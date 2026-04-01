import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import morgan from 'morgan';
import { insertAuditLog, query, withTransaction } from './db';
import { parsePagination } from './pagination';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));

type UserRoleCode =
  | 'ROLE_SYSADMIN'
  | 'ROLE_MINISTER'
  | 'ROLE_DG'
  | 'ROLE_DIRECTOR'
  | 'ROLE_PM'
  | 'ROLE_PROCUREMENT'
  | 'ROLE_WAREHOUSE'
  | 'ROLE_ME'
  | 'ROLE_INSTITUTION'
  | 'ROLE_USER';

interface UserRole {
  name: string;
  code: UserRoleCode;
  description: string;
}

const userRoles: UserRole[] = [
  {
    name: 'System Administrator',
    code: 'ROLE_SYSADMIN',
    description: 'Full access to all modules, user management, system configuration',
  },
  {
    name: 'Minister',
    code: 'ROLE_MINISTER',
    description: 'Read-only access to all ministerial dashboards',
  },
  {
    name: 'Director General',
    code: 'ROLE_DG',
    description: 'Full oversight access, approvals, executive dashboard',
  },
  {
    name: 'Department Director',
    code: 'ROLE_DIRECTOR',
    description: 'Module access limited to own department',
  },
  {
    name: 'Project Manager',
    code: 'ROLE_PM',
    description: 'Full access to Project Management module',
  },
  {
    name: 'Procurement Officer',
    code: 'ROLE_PROCUREMENT',
    description: 'Create/manage procurement requests and purchase orders',
  },
  {
    name: 'Warehouse Officer',
    code: 'ROLE_WAREHOUSE',
    description: 'Full access to NFI Inventory module',
  },
  {
    name: 'M&E Officer',
    code: 'ROLE_ME',
    description: 'Access to Business Plan Tracker and reporting',
  },
  {
    name: 'Institution Officer',
    code: 'ROLE_INSTITUTION',
    description: 'Access to FPIFSTS module for their institution',
  },
  {
    name: 'General User',
    code: 'ROLE_USER',
    description: 'Read-only access to relevant modules',
  },
];

interface UserRecord {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRoleCode;
  departmentId: string;
  failedAttempts: number;
  lockedUntil: Date | null;
  resetOtp?: string | null;
  resetOtpExpiresAt?: Date | null;
}

const users: UserRecord[] = [];

// Seed demo user with bcrypt cost factor 12
function seedDemoUser() {
  if (users.length > 0) {
    return;
  }
  const passwordHash = bcrypt.hashSync('Password123!', 12);
  users.push({
    id: '1',
    username: 'admin',
    passwordHash,
    role: 'ROLE_SYSADMIN',
    departmentId: 'HQ',
    failedAttempts: 0,
    lockedUntil: null,
    resetOtp: null,
    resetOtpExpiresAt: null,
  });
}

seedDemoUser();

interface JwtPayloadCustom {
  user_id: string;
  role: UserRoleCode;
  department_id: string;
}

const accessTokenExpirySeconds = 8 * 60 * 60; // 8 hours
const refreshTokenExpirySeconds = 7 * 24 * 60 * 60; // 7 days

const jwtSecret = process.env.JWT_SECRET || 'change-me-in-production';

function signAccessToken(payload: JwtPayloadCustom): string {
  return jwt.sign(payload, jwtSecret, { expiresIn: accessTokenExpirySeconds });
}

function signRefreshToken(payload: JwtPayloadCustom): string {
  return jwt.sign(payload, jwtSecret, { expiresIn: refreshTokenExpirySeconds });
}

function validatePasswordPolicy(password: string): { valid: boolean; message?: string } {
  if (password.length < 10) {
    return { valid: false, message: 'Password must be at least 10 characters long.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain an uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain a lowercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain a digit.' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain a special character.' };
  }
  return { valid: true };
}

function authMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  const token = authHeader.substring('Bearer '.length);
  try {
    const decoded = jwt.verify(token, jwtSecret) as JwtPayloadCustom & jwt.JwtPayload;
    (req as any).user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

interface ApiSuccess<T> {
  status: 'success';
  message: string;
  data: T;
  pagination?: {
    page: number;
    per_page: number;
    total?: number;
  };
}

interface ApiError {
  status: 'error';
  code: string;
  message: string;
  details?: unknown[];
}

function ok<T>(
  res: express.Response,
  data: T,
  message = 'OK',
  pagination?: ApiSuccess<T>['pagination'],
) {
  const body: ApiSuccess<T> = {
    status: 'success',
    message,
    data,
  };
  if (pagination) {
    body.pagination = pagination;
  }
  return res.json(body);
}

function error(
  res: express.Response,
  httpStatus: number,
  message: string,
  data?: unknown,
  code = 'GENERIC_ERROR',
  details?: unknown[],
) {
  const body: ApiError = {
    status: 'error',
    code,
    message,
  };
  if (details && details.length > 0) {
    body.details = details;
  }
  return res.status(httpStatus).json(body);
}

app.get('/health', (_req, res) => {
  return ok(res, { status: 'ok' }, 'Health check');
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    return error(res, 400, 'Username and password are required');
  }

  let user = users.find((u) => u.username === username);

  // Fallback demo sysadmin account if seeding failed for some reason
  if (!user && username === 'admin' && password === 'Password123!') {
    const passwordHash = await bcrypt.hash(password, 12);
    user = {
      id: '1',
      username: 'admin',
      passwordHash,
      role: 'ROLE_SYSADMIN',
      departmentId: 'HQ',
      failedAttempts: 0,
      lockedUntil: null,
      resetOtp: null,
      resetOtpExpiresAt: null,
    };
    users.push(user);
  }

  if (!user) {
    return error(res, 401, 'Invalid credentials');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return error(res, 423, 'Account locked. Please try again later.');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    user.failedAttempts += 1;
    if (user.failedAttempts >= 5) {
      const lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      user.lockedUntil = lockedUntil;
      void insertAuditLog({
        userId: null,
        action: 'LOGIN_LOCKED',
        tableName: 'users',
        recordId: Number(user.id),
        ipAddress: req.ip,
        oldValues: { failedAttempts: user.failedAttempts },
      });
      return error(res, 423, 'Account locked after multiple failed attempts.');
    }
    return error(res, 401, 'Invalid credentials');
  }

  user.failedAttempts = 0;
  user.lockedUntil = null;

  const payload: JwtPayloadCustom = {
    user_id: user.id,
    role: user.role,
    department_id: user.departmentId,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  void insertAuditLog({
    userId: Number(user.id),
    action: 'LOGIN_SUCCESS',
    tableName: 'users',
    recordId: Number(user.id),
    ipAddress: req.ip,
    newValues: { lastLogin: new Date().toISOString() },
  });

  return ok(res, {
    accessToken,
    refreshToken,
    expiresIn: accessTokenExpirySeconds,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      departmentId: user.departmentId,
    },
  }, 'Login successful');
});

app.post('/api/auth/register', async (req, res) => {
  const {
    username,
    password,
    role,
    departmentId,
  } = req.body as {
    username?: string;
    password?: string;
    role?: UserRoleCode;
    departmentId?: string;
  };

  if (!username || !password || !role || !departmentId) {
    return error(
      res,
      400,
      'Username, password, role and departmentId are required.',
    );
  }

  if (users.some((u) => u.username === username)) {
    return error(res, 409, 'Username already exists.');
  }

  const policy = validatePasswordPolicy(password);
  if (!policy.valid) {
    return error(res, 400, policy.message ?? 'Password policy violation.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const id = (users.length + 1).toString();
  const user: UserRecord = {
    id,
    username,
    passwordHash,
    role,
    departmentId,
    failedAttempts: 0,
    lockedUntil: null,
    resetOtp: null,
    resetOtpExpiresAt: null,
  };
  users.push(user);
  void insertAuditLog({
    userId: Number(user.id),
    action: 'USER_REGISTER',
    tableName: 'users',
    recordId: Number(user.id),
    ipAddress: req.ip,
    newValues: {
      username: user.username,
      role: user.role,
      departmentId: user.departmentId,
    },
  });

  return res.status(201).json({
    status: 'success',
    message: 'User registered.',
    data: {
      id: user.id,
      username: user.username,
      role: user.role,
      departmentId: user.departmentId,
    },
  });
});

app.post('/api/auth/request-reset', (req, res) => {
  const { username } = req.body as { username?: string };
  if (!username) {
    return error(res, 400, 'Username is required.');
  }

  const user = users.find((u) => u.username === username);
  if (!user) {
    // Do not reveal user existence
    return ok(res, null, 'If the account exists, a reset code has been sent.');
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  user.resetOtp = otp;
  user.resetOtpExpiresAt = expiresAt;

  // In production, send OTP via email. For now, return it for testing.
  void insertAuditLog({
    userId: Number(user.id),
    action: 'PASSWORD_RESET_REQUEST',
    tableName: 'users',
    recordId: Number(user.id),
    ipAddress: req.ip,
  });

  return ok(
    res,
    {
      otp,
      expiresAt: expiresAt.toISOString(),
    },
    'Password reset OTP generated.',
  );
});

app.post('/api/auth/confirm-reset', async (req, res) => {
  const { username, otp, newPassword } = req.body as {
    username?: string;
    otp?: string;
    newPassword?: string;
  };

  if (!username || !otp || !newPassword) {
    return error(res, 400, 'Username, OTP and newPassword are required.');
  }

  const user = users.find((u) => u.username === username);
  if (!user || !user.resetOtp || !user.resetOtpExpiresAt) {
    return error(res, 400, 'Invalid OTP or user.');
  }

  if (user.resetOtpExpiresAt < new Date()) {
    return error(res, 400, 'OTP has expired.');
  }

  if (user.resetOtp !== otp) {
    return error(res, 400, 'Invalid OTP.');
  }

  const policy = validatePasswordPolicy(newPassword);
  if (!policy.valid) {
    return error(res, 400, policy.message ?? 'Password policy violation.');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.resetOtp = null;
  user.resetOtpExpiresAt = null;
  user.failedAttempts = 0;
  user.lockedUntil = null;
  void insertAuditLog({
    userId: Number(user.id),
    action: 'PASSWORD_RESET_CONFIRM',
    tableName: 'users',
    recordId: Number(user.id),
    ipAddress: req.ip,
  });

  return ok(res, null, 'Password has been reset successfully.');
});

app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (!refreshToken) {
    return error(res, 400, 'Refresh token is required');
  }

  try {
    const decoded = jwt.verify(refreshToken, jwtSecret) as JwtPayloadCustom & jwt.JwtPayload;
    const payload: JwtPayloadCustom = {
      user_id: decoded.user_id,
      role: decoded.role,
      department_id: decoded.department_id,
    };
    const newAccessToken = signAccessToken(payload);
    return ok(
      res,
      {
        accessToken: newAccessToken,
        expiresIn: accessTokenExpirySeconds,
      },
      'Token refreshed',
    );
  } catch (err) {
    return error(res, 401, 'Invalid or expired refresh token');
  }
});

app.get('/roles', authMiddleware, (_req, res) => {
  return ok(res, userRoles, 'Roles retrieved');
});

// NFI ITEMS
app.get('/api/v1/items', authMiddleware, async (req, res) => {
  const { page, perPage, offset, limit } = parsePagination(req.query);
  try {
    const items = await query<{
      item_id: number;
      item_code: string;
      item_name: string;
      category: string;
      unit_type: string;
      description: string | null;
      low_stock_threshold: number;
      created_at: string;
    }>(
      'SELECT * FROM items ORDER BY created_at DESC OFFSET $1 LIMIT $2',
      [offset, limit],
    );

    return ok(
      res,
      items,
      'Items retrieved',
      {
        page,
        per_page: perPage,
      },
    );
  } catch (err) {
    return error(res, 500, 'Failed to load items');
  }
});

app.post('/api/v1/items', authMiddleware, async (req, res) => {
  const { item_code, item_name, category, unit_type, description, low_stock_threshold } =
    req.body as {
      item_code?: string;
      item_name?: string;
      category?: string;
      unit_type?: string;
      description?: string | null;
      low_stock_threshold?: number;
    };

  if (!item_code || !item_name || !category || !unit_type) {
    return error(res, 400, 'item_code, item_name, category and unit_type are required');
  }

  try {
    const [row] = await query<{ item_id: number }>(
      `INSERT INTO items
        (item_code, item_name, category, unit_type, description, low_stock_threshold)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, 10))
       RETURNING item_id`,
      [item_code, item_name, category, unit_type, description ?? null, low_stock_threshold],
    );

    void insertAuditLog({
      userId: null,
      action: 'ITEM_CREATE',
      tableName: 'items',
      recordId: row.item_id,
      ipAddress: req.ip,
      newValues: {
        item_code,
        item_name,
        category,
        unit_type,
      },
    });

    return ok(res, { id: row.item_id }, 'Item created');
  } catch (err) {
    return error(res, 500, 'Failed to create item');
  }
});

app.put('/api/v1/items/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return error(res, 400, 'Valid item id is required');
  }

  const { item_name, category, unit_type, description, low_stock_threshold } = req.body as {
    item_name?: string;
    category?: string;
    unit_type?: string;
    description?: string | null;
    low_stock_threshold?: number;
  };

  try {
    await query(
      `UPDATE items
       SET item_name = COALESCE($1, item_name),
           category = COALESCE($2, category),
           unit_type = COALESCE($3, unit_type),
           description = COALESCE($4, description),
           low_stock_threshold = COALESCE($5, low_stock_threshold)
       WHERE item_id = $6`,
      [item_name, category, unit_type, description ?? null, low_stock_threshold, id],
    );

    void insertAuditLog({
      userId: null,
      action: 'ITEM_UPDATE',
      tableName: 'items',
      recordId: id,
      ipAddress: req.ip,
      newValues: {
        item_name,
        category,
        unit_type,
        description,
        low_stock_threshold,
      },
    });

    return ok(res, null, 'Item updated');
  } catch (err) {
    return error(res, 500, 'Failed to update item');
  }
});

app.delete('/api/v1/items/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return error(res, 400, 'Valid item id is required');
  }

  try {
    await query('DELETE FROM items WHERE item_id = $1', [id]);
    void insertAuditLog({
      userId: null,
      action: 'ITEM_DELETE',
      tableName: 'items',
      recordId: id,
      ipAddress: req.ip,
    });
    return ok(res, null, 'Item deleted');
  } catch (err) {
    return error(res, 500, 'Failed to delete item');
  }
});

// NFI WAREHOUSES
app.get('/api/v1/warehouses', authMiddleware, async (req, res) => {
  try {
    const warehouses = await query<{
      warehouse_id: number;
      location_name: string;
      province: string | null;
      contact_person: string | null;
    }>('SELECT * FROM warehouses ORDER BY location_name ASC');

    return ok(res, warehouses, 'Warehouses retrieved');
  } catch (err) {
    return error(res, 500, 'Failed to load warehouses');
  }
});

app.post('/api/v1/warehouses', authMiddleware, async (req, res) => {
  const { location_name, province, contact_person } = req.body as {
    location_name?: string;
    province?: string | null;
    contact_person?: string | null;
  };

  if (!location_name) {
    return error(res, 400, 'location_name is required');
  }

  try {
    const [row] = await query<{ warehouse_id: number }>(
      `INSERT INTO warehouses (location_name, province, contact_person)
       VALUES ($1, $2, $3)
       RETURNING warehouse_id`,
      [location_name, province ?? null, contact_person ?? null],
    );

    void insertAuditLog({
      userId: null,
      action: 'WAREHOUSE_CREATE',
      tableName: 'warehouses',
      recordId: row.warehouse_id,
      ipAddress: req.ip,
      newValues: { location_name, province, contact_person },
    });

    return ok(res, { id: row.warehouse_id }, 'Warehouse created');
  } catch (err) {
    return error(res, 500, 'Failed to create warehouse');
  }
});

app.put('/api/v1/warehouses/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return error(res, 400, 'Valid warehouse id is required');
  }

  const { location_name, province, contact_person } = req.body as {
    location_name?: string;
    province?: string | null;
    contact_person?: string | null;
  };

  try {
    await query(
      `UPDATE warehouses
       SET location_name = COALESCE($1, location_name),
           province = COALESCE($2, province),
           contact_person = COALESCE($3, contact_person)
       WHERE warehouse_id = $4`,
      [location_name, province ?? null, contact_person ?? null, id],
    );

    void insertAuditLog({
      userId: null,
      action: 'WAREHOUSE_UPDATE',
      tableName: 'warehouses',
      recordId: id,
      ipAddress: req.ip,
      newValues: { location_name, province, contact_person },
    });

    return ok(res, null, 'Warehouse updated');
  } catch (err) {
    return error(res, 500, 'Failed to update warehouse');
  }
});

app.delete('/api/v1/warehouses/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return error(res, 400, 'Valid warehouse id is required');
  }

  try {
    await query('DELETE FROM warehouses WHERE warehouse_id = $1', [id]);
    void insertAuditLog({
      userId: null,
      action: 'WAREHOUSE_DELETE',
      tableName: 'warehouses',
      recordId: id,
      ipAddress: req.ip,
    });
    return ok(res, null, 'Warehouse deleted');
  } catch (err) {
    return error(res, 500, 'Failed to delete warehouse');
  }
});

// NFI STOCK
app.get('/api/v1/stock', authMiddleware, async (req, res) => {
  const { page, perPage, offset, limit } = parsePagination(req.query);
  try {
    const rows = await query<{
      item_id: number;
      item_name: string;
      warehouse_id: number;
      location_name: string;
      quantity_available: number;
      low_stock_threshold: number;
    }>(
      `SELECT s.item_id,
              i.item_name,
              s.warehouse_id,
              w.location_name,
              s.quantity_available,
              i.low_stock_threshold
       FROM stock s
       JOIN items i ON i.item_id = s.item_id
       JOIN warehouses w ON w.warehouse_id = s.warehouse_id
       ORDER BY i.item_name ASC
       OFFSET $1 LIMIT $2`,
      [offset, limit],
    );

    return ok(res, rows, 'Stock list', {
      page,
      per_page: perPage,
    });
  } catch (err) {
    return error(res, 500, 'Failed to load stock');
  }
});

// NFI STOCK MOVEMENTS
app.post('/api/v1/stock-movements', authMiddleware, async (req, res) => {
  const user = (req as any).user as JwtPayloadCustom;
  const { itemId, warehouseId, movementType, quantity, issueRequestId, notes } = req.body as {
    itemId?: number;
    warehouseId?: number;
    movementType?: 'IN' | 'OUT' | 'TRANSFER';
    quantity?: number;
    issueRequestId?: number | null;
    notes?: string | null;
  };

  if (!itemId || !warehouseId || !movementType || !quantity || quantity <= 0) {
    return error(
      res,
      400,
      'itemId, warehouseId, movementType and positive quantity are required',
    );
  }

  try {
    await withTransaction(async (client) => {
      const { rows: stockRows } = await client.query<{
        stock_id: number;
        quantity_available: number;
      }>(
        'SELECT stock_id, quantity_available FROM stock WHERE item_id = $1 AND warehouse_id = $2 FOR UPDATE',
        [itemId, warehouseId],
      );

      const stock = stockRows[0];
      const currentQty = stock?.quantity_available ?? 0;
      let newQty = currentQty;

      if (movementType === 'IN') {
        newQty = currentQty + quantity;
      } else if (movementType === 'OUT') {
        if (currentQty - quantity < 0) {
          throw new Error('STOCK_NEGATIVE');
        }
        newQty = currentQty - quantity;
      }

      if (stock) {
        await client.query(
          'UPDATE stock SET quantity_available = $1, updated_at = NOW() WHERE stock_id = $2',
          [newQty, stock.stock_id],
        );
      } else {
        await client.query(
          'INSERT INTO stock (item_id, warehouse_id, quantity_available) VALUES ($1, $2, $3)',
          [itemId, warehouseId, newQty],
        );
      }

      await client.query(
        `INSERT INTO stock_movements
          (item_id, warehouse_id, movement_type, quantity, issue_request_id, recorded_by, approved_by, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $6, $7)`,
        [itemId, warehouseId, movementType, quantity, issueRequestId ?? null, Number(user.user_id), notes ?? null],
      );
    });

    return ok(res, null, 'Stock movement recorded');
  } catch (err) {
    if (err instanceof Error && err.message === 'STOCK_NEGATIVE') {
      return error(res, 400, 'Stock quantity cannot go negative', undefined, 'STOCK_NEGATIVE');
    }
    return error(res, 500, 'Failed to record stock movement');
  }
});

// NFI ISSUE REQUESTS
app.get('/api/v1/issue-requests', authMiddleware, async (req, res) => {
  const { page, perPage, offset, limit } = parsePagination(req.query);
  try {
    const requests = await query<{
      request_id: number;
      item_id: number;
      quantity: number;
      status: string;
      request_date: string;
    }>(
      `SELECT request_id, item_id, quantity, status, request_date
       FROM issue_requests
       ORDER BY request_date DESC
       OFFSET $1 LIMIT $2`,
      [offset, limit],
    );

    return ok(res, requests, 'Issue requests retrieved', {
      page,
      per_page: perPage,
    });
  } catch (err) {
    return error(res, 500, 'Failed to load issue requests');
  }
});

app.post('/api/v1/issue-requests', authMiddleware, async (req, res) => {
  const user = (req as any).user as JwtPayloadCustom;
  const { itemId, quantity, issuedTo } = req.body as {
    itemId?: number;
    quantity?: number;
    issuedTo?: string;
  };

  if (!itemId || !quantity || quantity <= 0) {
    return error(res, 400, 'itemId and positive quantity are required');
  }

  try {
    const [row] = await query<{ request_id: number }>(
      `INSERT INTO issue_requests
        (item_id, quantity, requested_by, issued_to, department_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING request_id`,
      [itemId, quantity, Number(user.user_id), issuedTo ?? null, null],
    );

    void insertAuditLog({
      userId: Number(user.user_id),
      action: 'ISSUE_REQUEST_CREATE',
      tableName: 'issue_requests',
      recordId: row.request_id,
      ipAddress: req.ip,
      newValues: { itemId, quantity, issuedTo },
    });

    return ok(res, { id: row.request_id }, 'Issue request created');
  } catch (err) {
    return error(res, 500, 'Failed to create issue request');
  }
});

app.patch('/api/v1/issue-requests/:id', authMiddleware, async (req, res) => {
  const user = (req as any).user as JwtPayloadCustom;
  const id = Number(req.params.id);
  const { status } = req.body as { status?: 'APPROVED' | 'REJECTED' | 'ISSUED' };

  if (!id || !status) {
    return error(res, 400, 'Request id and status are required');
  }

  try {
    await withTransaction(async (client) => {
      const { rows: existingRows } = await client.query<{
        request_id: number;
        item_id: number;
        quantity: number;
        status: string;
      }>('SELECT * FROM issue_requests WHERE request_id = $1 FOR UPDATE', [id]);
      const existing = existingRows[0];
      if (!existing) {
        return error(res, 404, 'Issue request not found', undefined, 'RESOURCE_NOT_FOUND');
      }

      if (status === 'ISSUED') {
        const { rows: stockRows } = await client.query<{
          stock_id: number;
          quantity_available: number;
        }>(
          'SELECT stock_id, quantity_available FROM stock WHERE item_id = $1 FOR UPDATE',
          [existing.item_id],
        );
        const stock = stockRows[0];
        const currentQty = stock?.quantity_available ?? 0;
        if (currentQty - existing.quantity < 0) {
          return error(res, 400, 'Stock quantity cannot go negative', undefined, 'STOCK_NEGATIVE');
        }

        const newQty = currentQty - existing.quantity;
        if (stock) {
          await client.query(
            'UPDATE stock SET quantity_available = $1, updated_at = NOW() WHERE stock_id = $2',
            [newQty, stock.stock_id],
          );
        } else {
          await client.query(
            'INSERT INTO stock (item_id, warehouse_id, quantity_available) VALUES ($1, $2, $3)',
            [existing.item_id, 1, newQty],
          );
        }

        await client.query(
          `INSERT INTO stock_movements
            (item_id, warehouse_id, movement_type, quantity, issue_request_id, recorded_by, approved_by)
           VALUES ($1, $2, 'OUT', $3, $4, $5, $5)`,
          [existing.item_id, 1, existing.quantity, existing.request_id, Number(user.user_id)],
        );
      }

      await client.query(
        'UPDATE issue_requests SET status = $1, approved_by = $2 WHERE request_id = $3',
        [status, Number(user.user_id), existing.request_id],
      );
    });

    return ok(res, null, 'Issue request updated');
  } catch (err) {
    return error(res, 500, 'Failed to update issue request');
  }
});

// NFI DASHBOARD SUMMARY
app.get('/api/v1/nfi/dashboard', authMiddleware, async (_req, res) => {
  try {
    const [itemsCount] = await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM items');
    const [warehousesCount] = await query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM warehouses',
    );
    const [lowStockCount] = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM stock s
       JOIN items i ON i.item_id = s.item_id
       WHERE s.quantity_available < i.low_stock_threshold`,
    );
    const [pendingIssues] = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM issue_requests
       WHERE status IN ('PENDING','APPROVED')`,
    );

    const data = {
      totalItems: Number(itemsCount?.count ?? 0),
      totalWarehouses: Number(warehousesCount?.count ?? 0),
      lowStockAlerts: Number(lowStockCount?.count ?? 0),
      pendingIssueRequests: Number(pendingIssues?.count ?? 0),
    };

    return ok(res, data, 'NFI dashboard summary');
  } catch (err) {
    return error(res, 500, 'Failed to load NFI dashboard');
  }
});

// ----------------------------
// Procurement Management
// ----------------------------

// Helper to decide approval chain based on total_estimate
function getProcurementApprovalSteps(totalEstimate: number): string[] {
  if (totalEstimate < 100_000) {
    return ['ROLE_DIRECTOR'];
  }
  if (totalEstimate >= 100_000 && totalEstimate <= 500_000) {
    return ['ROLE_DIRECTOR', 'ROLE_PROCUREMENT'];
  }
  if (totalEstimate > 500_000 && totalEstimate <= 2_000_000) {
    return ['ROLE_DIRECTOR', 'ROLE_PROCUREMENT', 'ROLE_DG'];
  }
  return ['ROLE_DIRECTOR', 'ROLE_PROCUREMENT', 'ROLE_DG', 'ROLE_MINISTER'];
}

// PROCUREMENT REQUESTS
app.get('/api/v1/procurement/requests', authMiddleware, async (req, res) => {
  const { page, perPage, offset, limit } = parsePagination(req.query);
  try {
    const rows = await query<{
      request_id: number;
      department_id: number | null;
      requested_by: number | null;
      requested_date: string;
      justification: string;
      total_estimate: string | null;
      status: string;
    }>(
      `SELECT request_id, department_id, requested_by, requested_date,
              justification, total_estimate, status
       FROM procurement_requests
       ORDER BY requested_date DESC
       OFFSET $1 LIMIT $2`,
      [offset, limit],
    );

    return ok(res, rows, 'Procurement requests retrieved', {
      page,
      per_page: perPage,
    });
  } catch (err) {
    return error(res, 500, 'Failed to load procurement requests');
  }
});

app.post('/api/v1/procurement/requests', authMiddleware, async (req, res) => {
  const user = (req as any).user as JwtPayloadCustom;
  const { departmentId, justification, totalEstimate } = req.body as {
    departmentId?: number;
    justification?: string;
    totalEstimate?: number;
  };

  if (!departmentId || !justification || totalEstimate === undefined) {
    return error(
      res,
      400,
      'departmentId, justification and totalEstimate are required',
    );
  }

  try {
    const [row] = await query<{ request_id: number }>(
      `INSERT INTO procurement_requests
        (department_id, requested_by, justification, total_estimate, status)
       VALUES ($1, $2, $3, $4, 'DRAFT')
       RETURNING request_id`,
      [departmentId, Number(user.user_id), justification, totalEstimate],
    );

    void insertAuditLog({
      userId: Number(user.user_id),
      action: 'PROC_REQUEST_CREATE',
      tableName: 'procurement_requests',
      recordId: row.request_id,
      ipAddress: req.ip,
      newValues: { departmentId, justification, totalEstimate },
    });

    return ok(res, { id: row.request_id }, 'Procurement request created');
  } catch (err) {
    return error(res, 500, 'Failed to create procurement request');
  }
});

app.get('/api/v1/procurement/requests/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return error(res, 400, 'Valid request id is required');
  }

  try {
    const [request] = await query<{
      request_id: number;
      department_id: number | null;
      requested_by: number | null;
      requested_date: string;
      justification: string;
      total_estimate: string | null;
      status: string;
    }>(
      'SELECT * FROM procurement_requests WHERE request_id = $1',
      [id],
    );

    if (!request) {
      return error(res, 404, 'Procurement request not found', undefined, 'RESOURCE_NOT_FOUND');
    }

    const items = await query<{
      item_id: number;
      item_name: string;
      unit_type: string;
      unit_price: string;
      quantity: string;
      total_price: string;
    }>(
      `SELECT item_id, item_name, unit_type, unit_price, quantity, total_price
       FROM procurement_items
       WHERE request_id = $1`,
      [id],
    );

    const steps = await query<{
      step_id: number;
      step_order: number;
      approver_role: string;
      decision: string | null;
      comments: string | null;
      decided_at: string | null;
    }>(
      `SELECT step_id, step_order, approver_role, decision, comments, decided_at
       FROM approval_steps
       WHERE request_id = $1
       ORDER BY step_order ASC`,
      [id],
    );

    return ok(res, { request, items, steps }, 'Procurement request details');
  } catch (err) {
    return error(res, 500, 'Failed to load procurement request');
  }
});

// Add items to a procurement request
app.post(
  '/api/v1/procurement/requests/:id/items',
  authMiddleware,
  async (req, res) => {
    const id = Number(req.params.id);
    if (!id) {
      return error(res, 400, 'Valid request id is required');
    }
    const { item_name, unit_type, unit_price, quantity } = req.body as {
      item_name?: string;
      unit_type?: string;
      unit_price?: number;
      quantity?: number;
    };

    if (!item_name || !unit_type || unit_price === undefined || quantity === undefined) {
      return error(
        res,
        400,
        'item_name, unit_type, unit_price and quantity are required',
      );
    }

    try {
      const [row] = await query<{ item_id: number }>(
        `INSERT INTO procurement_items
          (request_id, item_name, unit_type, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING item_id`,
        [id, item_name, unit_type, unit_price, quantity],
      );

      return ok(res, { id: row.item_id }, 'Procurement item added');
    } catch (err) {
      return error(res, 500, 'Failed to add procurement item');
    }
  },
);

// Submit a procurement request and create approval steps
app.post(
  '/api/v1/procurement/requests/:id/submit',
  authMiddleware,
  async (req, res) => {
    const id = Number(req.params.id);
    if (!id) {
      return error(res, 400, 'Valid request id is required');
    }

    try {
      await withTransaction(async (client) => {
        const { rows } = await client.query<{
          request_id: number;
          total_estimate: string | null;
          status: string;
        }>(
          'SELECT request_id, total_estimate, status FROM procurement_requests WHERE request_id = $1 FOR UPDATE',
          [id],
        );
        const request = rows[0];
        if (!request) {
          throw new Error('NOT_FOUND');
        }
        if (request.status !== 'DRAFT') {
          return;
        }

        const totalEstimate = Number(request.total_estimate ?? 0);
        const rolesChain = getProcurementApprovalSteps(totalEstimate);

        await client.query(
          'UPDATE procurement_requests SET status = $1 WHERE request_id = $2',
          ['SUBMITTED', id],
        );

        let order = 1;
        // create approval_steps with approver_role and decision PENDING
        for (const role of rolesChain) {
          await client.query(
            `INSERT INTO approval_steps
              (request_id, step_order, approver_role, decision)
             VALUES ($1, $2, $3, 'PENDING')`,
            [id, order, role],
          );
          order += 1;
        }
      });

      return ok(res, null, 'Procurement request submitted');
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_FOUND') {
        return error(res, 404, 'Procurement request not found', undefined, 'RESOURCE_NOT_FOUND');
      }
      return error(res, 500, 'Failed to submit procurement request');
    }
  },
);

// Approve or reject a step
app.post(
  '/api/v1/procurement/approval-steps/:stepId/decision',
  authMiddleware,
  async (req, res) => {
    const user = (req as any).user as JwtPayloadCustom;
    const stepId = Number(req.params.stepId);
    const { decision, comments } = req.body as {
      decision?: 'APPROVED' | 'REJECTED';
      comments?: string;
    };

    if (!stepId || !decision) {
      return error(res, 400, 'stepId and decision are required');
    }

    try {
      await withTransaction(async (client) => {
        const { rows } = await client.query<{
          step_id: number;
          request_id: number;
          step_order: number;
          approver_role: string;
          decision: string | null;
        }>(
          'SELECT * FROM approval_steps WHERE step_id = $1 FOR UPDATE',
          [stepId],
        );
        const step = rows[0];
        if (!step) {
          throw new Error('NOT_FOUND');
        }

        // Basic role check: user must have same role as approver_role
        if (step.approver_role !== user.role) {
          throw new Error('FORBIDDEN');
        }

        await client.query(
          `UPDATE approval_steps
           SET decision = $1, comments = $2, decided_at = NOW(), approver_id = $3
           WHERE step_id = $4`,
          [decision, comments ?? null, Number(user.user_id), stepId],
        );

        if (decision === 'REJECTED') {
          await client.query(
            'UPDATE procurement_requests SET status = $1 WHERE request_id = $2',
            ['REJECTED', step.request_id],
          );
          return;
        }

        // If all steps are approved, advance request status
        const { rows: steps } = await client.query<{
          decision: string | null;
        }>(
          'SELECT decision FROM approval_steps WHERE request_id = $1',
          [step.request_id],
        );
        const allApproved = steps.every((s) => s.decision === 'APPROVED');
        if (allApproved) {
          await client.query(
            'UPDATE procurement_requests SET status = $1 WHERE request_id = $2',
            ['DG_APPROVED', step.request_id],
          );
        }
      });

      return ok(res, null, 'Approval decision recorded');
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_FOUND') {
        return error(res, 404, 'Approval step not found', undefined, 'RESOURCE_NOT_FOUND');
      }
      if (err instanceof Error && err.message === 'FORBIDDEN') {
        return error(res, 403, 'You are not allowed to approve this step', undefined, 'FORBIDDEN');
      }
      return error(res, 500, 'Failed to record approval decision');
    }
  },
);

// VENDORS
app.get('/api/v1/procurement/vendors', authMiddleware, async (_req, res) => {
  try {
    const vendors = await query<{
      vendor_id: number;
      vendor_name: string;
      contact_name: string | null;
      phone: string | null;
      email: string | null;
      address: string | null;
      tax_id: string | null;
      is_active: boolean;
    }>('SELECT * FROM vendors ORDER BY vendor_name ASC');

    return ok(res, vendors, 'Vendors retrieved');
  } catch (err) {
    return error(res, 500, 'Failed to load vendors');
  }
});

app.post('/api/v1/procurement/vendors', authMiddleware, async (req, res) => {
  const {
    vendor_name,
    contact_name,
    phone,
    email,
    address,
    tax_id,
  } = req.body as {
    vendor_name?: string;
    contact_name?: string | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    tax_id?: string | null;
  };

  if (!vendor_name) {
    return error(res, 400, 'vendor_name is required');
  }

  try {
    const [row] = await query<{ vendor_id: number }>(
      `INSERT INTO vendors
        (vendor_name, contact_name, phone, email, address, tax_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING vendor_id`,
      [vendor_name, contact_name ?? null, phone ?? null, email ?? null, address ?? null, tax_id ?? null],
    );

    return ok(res, { id: row.vendor_id }, 'Vendor created');
  } catch (err) {
    return error(res, 500, 'Failed to create vendor');
  }
});

// PURCHASE ORDERS
function buildPoNumber(year: number, deptCode: string, seq: number): string {
  const paddedSeq = seq.toString().padStart(4, '0');
  return `PO-${year}-${deptCode}-${paddedSeq}`;
}

app.post('/api/v1/procurement/purchase-orders', authMiddleware, async (req, res) => {
  const user = (req as any).user as JwtPayloadCustom;
  const { requestId, vendorId, deptCode } = req.body as {
    requestId?: number;
    vendorId?: number;
    deptCode?: string;
  };

  if (!requestId || !vendorId || !deptCode) {
    return error(res, 400, 'requestId, vendorId and deptCode are required');
  }

  try {
    const result = await withTransaction(async (client) => {
      const { rows: reqRows } = await client.query<{
        request_id: number;
        status: string;
        total_estimate: string | null;
      }>(
        'SELECT request_id, status, total_estimate FROM procurement_requests WHERE request_id = $1 FOR UPDATE',
        [requestId],
      );
      const request = reqRows[0];
      if (!request) {
        throw new Error('NOT_FOUND');
      }
      if (request.status !== 'DG_APPROVED') {
        throw new Error('INVALID_STATUS');
      }

      const year = new Date().getFullYear();
      const { rows: seqRows } = await client.query<{ seq: string }>(
        `SELECT COALESCE(MAX(po_id), 0) + 1 AS seq FROM purchase_orders WHERE EXTRACT(YEAR FROM issue_date) = $1`,
        [year],
      );
      const seq = Number(seqRows[0].seq);
      const poNumber = buildPoNumber(year, deptCode, seq);

      const totalAmount = Number(request.total_estimate ?? 0);

      const { rows: poRows } = await client.query<{
        po_id: number;
      }>(
        `INSERT INTO purchase_orders
          (request_id, vendor_id, po_number, total_amount, payment_status, deliver_status)
         VALUES ($1, $2, $3, $4, 'UNPAID', 'PENDING')
         RETURNING po_id`,
        [requestId, vendorId, poNumber, totalAmount],
      );

      await client.query(
        'UPDATE procurement_requests SET status = $1 WHERE request_id = $2',
        ['PO_ISSUED', requestId],
      );

      return { poId: poRows[0].po_id, poNumber };
    });

    void insertAuditLog({
      userId: Number(user.user_id),
      action: 'PO_CREATE',
      tableName: 'purchase_orders',
      recordId: result.poId,
      ipAddress: req.ip,
      newValues: { requestId, vendorId, poNumber: result.poNumber },
    });

    return ok(res, result, 'Purchase order created');
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      return error(res, 404, 'Procurement request not found', undefined, 'RESOURCE_NOT_FOUND');
    }
    if (err instanceof Error && err.message === 'INVALID_STATUS') {
      return error(
        res,
        400,
        'Procurement request must be fully approved before PO is issued',
        undefined,
        'INVALID_STATUS',
      );
    }
    return error(res, 500, 'Failed to create purchase order');
  }
});

// ----------------------------
// Ministerial Dashboard
// ----------------------------

function requireMinisterialRole(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  const user = (req as any).user as JwtPayloadCustom | undefined;
  if (!user) {
    return error(res, 401, 'Unauthenticated');
  }
  if (!['ROLE_MINISTER', 'ROLE_DG', 'ROLE_SYSADMIN'].includes(user.role)) {
    return error(res, 403, 'Access forbidden', undefined, 'FORBIDDEN');
  }
  return next();
}

app.get(
  '/api/v1/dashboard/ministerial',
  authMiddleware,
  requireMinisterialRole,
  async (_req, res) => {
    try {
      const [
        activeProjects,
        budgetUtilisation,
        procurementPipeline,
        kpiStatus,
        nfiLowStock,
        pendingExecTasks,
        overdueTasks,
        localSourcingRate,
        topFoodPurchases,
      ] = await Promise.all([
        // Total active projects
        query<{ count: string }>(
          `SELECT COUNT(*)::text AS count
           FROM projects
           WHERE status IN ('ACTIVE','PLANNED')`,
        ),
        // Budget utilisation: sum(disbursed) / sum(allocated)
        query<{ utilised: string | null }>(
          `SELECT
             CASE
               WHEN SUM(amount_allocated) = 0 THEN NULL
               ELSE (SUM(amount_disbursed) / NULLIF(SUM(amount_allocated),0)) * 100
             END AS utilised
           FROM project_funding`,
        ),
        // Procurement pipeline counts by status
        query<{ status: string; count: string }>(
          `SELECT status, COUNT(*)::text AS count
           FROM procurement_requests
           GROUP BY status`,
        ),
        // KPI achievement: average completion_percentage across logs
        query<{ avg_completion: string | null }>(
          `SELECT AVG(completion_percentage) AS avg_completion
           FROM performance_log`,
        ),
        // NFI low stock count
        query<{ count: string }>(
          `SELECT COUNT(*)::text AS count
           FROM stock s
           JOIN items i ON i.item_id = s.item_id
           WHERE s.quantity_available < i.low_stock_threshold`,
        ),
        // Pending executive tasks (status PENDING or IN_PROGRESS)
        query<{ count: string }>(
          `SELECT COUNT(*)::text AS count
           FROM tasks
           WHERE status IN ('PENDING','IN_PROGRESS')`,
        ),
        // Overdue tasks
        query<{ count: string }>(
          `SELECT COUNT(*)::text AS count
           FROM tasks
           WHERE status <> 'COMPLETED'
             AND deadline < CURRENT_DATE`,
        ),
        // FPIFSTS local sourcing rate: local_farmers vs all suppliers in purchase_records
        query<{ rate: string | null }>(
          `SELECT
             CASE
               WHEN COUNT(*) = 0 THEN NULL
               ELSE (SUM(CASE WHEN s.supplier_type = 'LOCAL_FARMER' THEN 1 ELSE 0 END)::decimal
                    / COUNT(*)) * 100
             END AS rate
           FROM purchase_records pr
           JOIN suppliers s ON s.supplier_id = pr.supplier_id`,
        ),
        // Top 5 food items by total quantity purchased (last 30 days)
        query<{ food_name: string; total_qty: string }>(
          `SELECT fi.food_name, SUM(pr.quantity)::text AS total_qty
           FROM purchase_records pr
           JOIN food_items fi ON fi.food_id = pr.food_id
           WHERE pr.purchase_date >= CURRENT_DATE - INTERVAL '30 days'
           GROUP BY fi.food_name
           ORDER BY SUM(pr.quantity) DESC
           LIMIT 5`,
        ),
      ]);

      const pipelineMap: Record<string, number> = {};
      for (const row of procurementPipeline) {
        pipelineMap[row.status] = Number(row.count);
      }

      const data = {
        totalActiveProjects: Number(activeProjects[0]?.count ?? 0),
        budgetUtilisationPercent: budgetUtilisation[0]?.utilised
          ? Number(budgetUtilisation[0].utilised)
          : null,
        procurementPipeline: pipelineMap,
        averageKpiCompletionPercent: kpiStatus[0]?.avg_completion
          ? Number(kpiStatus[0].avg_completion)
          : null,
        nfiLowStockAlerts: Number(nfiLowStock[0]?.count ?? 0),
        pendingExecutiveTasks: Number(pendingExecTasks[0]?.count ?? 0),
        overdueTasks: Number(overdueTasks[0]?.count ?? 0),
        fpifstsLocalSourcingRatePercent: localSourcingRate[0]?.rate
          ? Number(localSourcingRate[0].rate)
          : null,
        topFoodPurchasesLast30Days: topFoodPurchases.map((r) => ({
          foodName: r.food_name,
          totalQuantity: Number(r.total_qty),
        })),
      };

      return ok(res, data, 'Ministerial dashboard');
    } catch (err) {
      return error(res, 500, 'Failed to load ministerial dashboard');
    }
  },
);
// ----------------------------
// Project Management
// ----------------------------

// PROJECTS
app.get('/api/v1/projects', authMiddleware, async (req, res) => {
  const { page, perPage, offset, limit } = parsePagination(req.query);
  try {
    const rows = await query<{
      project_id: number;
      project_title: string;
      department_id: number | null;
      project_manager: number | null;
      location: string | null;
      province: string | null;
      budget: string | null;
      funding_source: string | null;
      start_date: string;
      end_date: string;
      status: string;
      risk_flag: boolean;
    }>(
      `SELECT *
       FROM projects
       ORDER BY created_at DESC
       OFFSET $1 LIMIT $2`,
      [offset, limit],
    );

    return ok(res, rows, 'Projects retrieved', {
      page,
      per_page: perPage,
    });
  } catch (err) {
    return error(res, 500, 'Failed to load projects');
  }
});

app.post('/api/v1/projects', authMiddleware, async (req, res) => {
  const user = (req as any).user as JwtPayloadCustom;
  const {
    project_title,
    department_id,
    project_manager,
    location,
    province,
    budget,
    funding_source,
    start_date,
    end_date,
  } = req.body as {
    project_title?: string;
    department_id?: number;
    project_manager?: number;
    location?: string;
    province?: string;
    budget?: number;
    funding_source?: string;
    start_date?: string;
    end_date?: string;
  };

  if (!project_title || !department_id || !project_manager || !start_date || !end_date) {
    return error(
      res,
      400,
      'project_title, department_id, project_manager, start_date and end_date are required',
    );
  }

  try {
    const [row] = await query<{ project_id: number }>(
      `INSERT INTO projects
        (project_title, department_id, project_manager, location, province,
         budget, funding_source, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING project_id`,
      [
        project_title,
        department_id,
        project_manager,
        location ?? null,
        province ?? null,
        budget ?? null,
        funding_source ?? null,
        start_date,
        end_date,
      ],
    );

    void insertAuditLog({
      userId: Number(user.user_id),
      action: 'PROJECT_CREATE',
      tableName: 'projects',
      recordId: row.project_id,
      ipAddress: req.ip,
      newValues: {
        project_title,
        department_id,
        project_manager,
        budget,
        funding_source,
      },
    });

    return ok(res, { id: row.project_id }, 'Project created');
  } catch (err) {
    return error(res, 500, 'Failed to create project');
  }
});

app.get('/api/v1/projects/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return error(res, 400, 'Valid project id is required');
  }

  try {
    const [project] = await query<{
      project_id: number;
      project_title: string;
      department_id: number | null;
      project_manager: number | null;
      location: string | null;
      province: string | null;
      budget: string | null;
      funding_source: string | null;
      start_date: string;
      end_date: string;
      status: string;
      risk_flag: boolean;
    }>('SELECT * FROM projects WHERE project_id = $1', [id]);

    if (!project) {
      return error(res, 404, 'Project not found', undefined, 'RESOURCE_NOT_FOUND');
    }

    const milestones = await query<{
      milestone_id: number;
      milestone_name: string;
      unit_type: string | null;
      target_date: string;
      completion_status: string;
      completion_date: string | null;
      notes: string | null;
    }>(
      'SELECT * FROM milestones WHERE project_id = $1 ORDER BY target_date ASC',
      [id],
    );

    const funding = await query<{
      funding_id: number;
      amount_allocated: string;
      amount_disbursed: string;
      balance: string;
      last_updated: string;
    }>(
      'SELECT * FROM project_funding WHERE project_id = $1 ORDER BY last_updated DESC',
      [id],
    );

    const documents = await query<{
      document_id: number;
      file_name: string;
      file_url: string;
      uploaded_date: string;
      uploaded_by: number | null;
    }>(
      'SELECT * FROM project_documents WHERE project_id = $1 ORDER BY uploaded_date DESC',
      [id],
    );

    return ok(res, { project, milestones, funding, documents }, 'Project details');
  } catch (err) {
    return error(res, 500, 'Failed to load project');
  }
});

app.post(
  '/api/v1/projects/:id/milestones',
  authMiddleware,
  async (req, res) => {
    const id = Number(req.params.id);
    if (!id) {
      return error(res, 400, 'Valid project id is required');
    }

    const { milestone_name, unit_type, target_date } = req.body as {
      milestone_name?: string;
      unit_type?: string;
      target_date?: string;
    };

    if (!milestone_name || !target_date) {
      return error(res, 400, 'milestone_name and target_date are required');
    }

    try {
      const [row] = await query<{ milestone_id: number }>(
        `INSERT INTO milestones
          (project_id, milestone_name, unit_type, target_date)
         VALUES ($1, $2, $3, $4)
         RETURNING milestone_id`,
        [id, milestone_name, unit_type ?? null, target_date],
      );

      return ok(res, { id: row.milestone_id }, 'Milestone created');
    } catch (err) {
      return error(res, 500, 'Failed to create milestone');
    }
  },
);

app.post(
  '/api/v1/projects/:id/funding',
  authMiddleware,
  async (req, res) => {
    const id = Number(req.params.id);
    if (!id) {
      return error(res, 400, 'Valid project id is required');
    }

    const { amount_allocated, amount_disbursed } = req.body as {
      amount_allocated?: number;
      amount_disbursed?: number;
    };

    if (amount_allocated === undefined) {
      return error(res, 400, 'amount_allocated is required');
    }

    try {
      const [row] = await query<{ funding_id: number }>(
        `INSERT INTO project_funding
          (project_id, amount_allocated, amount_disbursed)
         VALUES ($1, $2, COALESCE($3, 0))
         RETURNING funding_id`,
        [id, amount_allocated, amount_disbursed ?? 0],
      );

      return ok(res, { id: row.funding_id }, 'Project funding record created');
    } catch (err) {
      return error(res, 500, 'Failed to create project funding');
    }
  },
);

app.post(
  '/api/v1/projects/:id/documents',
  authMiddleware,
  async (req, res) => {
    const user = (req as any).user as JwtPayloadCustom;
    const id = Number(req.params.id);
    if (!id) {
      return error(res, 400, 'Valid project id is required');
    }

    const { file_name, file_url } = req.body as {
      file_name?: string;
      file_url?: string;
    };

    if (!file_name || !file_url) {
      return error(res, 400, 'file_name and file_url are required');
    }

    try {
      const [row] = await query<{ document_id: number }>(
        `INSERT INTO project_documents
          (project_id, file_name, file_url, uploaded_by)
         VALUES ($1, $2, $3, $4)
         RETURNING document_id`,
        [id, file_name, file_url, Number(user.user_id)],
      );

      return ok(res, { id: row.document_id }, 'Project document added');
    } catch (err) {
      return error(res, 500, 'Failed to add project document');
    }
  },
);

// List projects with overdue milestones and risk flag
app.get('/api/v1/projects/overdue', authMiddleware, async (_req, res) => {
  try {
    const rows = await query<{
      project_id: number;
      project_title: string;
      risk_flag: boolean;
    }>(
      `SELECT DISTINCT p.project_id, p.project_title, p.risk_flag
       FROM projects p
       JOIN milestones m ON m.project_id = p.project_id
       WHERE m.target_date < CURRENT_DATE
         AND m.completion_status <> 'COMPLETED'`,
    );

    return ok(res, rows, 'Projects with overdue milestones');
  } catch (err) {
    return error(res, 500, 'Failed to load overdue projects');
  }
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API server listening on port ${port}`);
});

