# MALFB System - Login Credentials

## 🔐 Department Login Credentials

### Department of Biosecurity

| Email | Password | Role | Name |
|-------|----------|------|------|
| biosecurity@malfb.gov.vu | biosecurity2026 | Director | Director of Biosecurity |
| biosecurity.admin@malfb.gov.vu | bio123 | Admin | Biosecurity Admin |
| biosecurity.officer@malfb.gov.vu | bio123 | Officer | Biosecurity Officer |

### Department of Forestry

| Email | Password | Role | Name |
|-------|----------|------|------|
| forestry@malfb.gov.vu | forestry2026 | Director | Director of Forestry |
| forestry.admin@malfb.gov.vu | forest123 | Admin | Forestry Admin |
| forestry.officer@malfb.gov.vu | forest123 | Officer | Forestry Officer |

### Department of Agriculture

| Email | Password | Role | Name |
|-------|----------|------|------|
| agriculture@malfb.gov.vu | agriculture2026 | Director | Director of Agriculture |
| agriculture.admin@malfb.gov.vu | agri123 | Admin | Agriculture Admin |
| agriculture.officer@malfb.gov.vu | agri123 | Officer | Agriculture Officer |

### Department of Livestock

| Email | Password | Role | Name |
|-------|----------|------|------|
| livestock@malfb.gov.vu | livestock2026 | Director | Director of Livestock |
| livestock.admin@malfb.gov.vu | live123 | Admin | Livestock Admin |
| livestock.officer@malfb.gov.vu | live123 | Officer | Livestock Officer |

### System Administrators (Can Access All Departments)

| Email | Password | Role | Name |
|-------|----------|------|------|
| admin@malfb.gov.vu | malfb2026 | System Admin | System Administrator |
| dg@malfb.gov.vu | director2026 | Director General | Director General |

---

## 🎯 Quick Test Credentials

**For quick testing, use:**
- **Email:** `admin@malfb.gov.vu`
- **Password:** `malfb2026`
- **Access:** All departments and modules

**Or department-specific:**
- **Email:** `agriculture@malfb.gov.vu`
- **Password:** `agriculture2026`
- **Access:** Agriculture department

---

## 📋 How to Login

1. **Select a Module** from the landing page
2. **Select Your Department** (Biosecurity, Forestry, Agriculture, or Livestock)
3. **Enter Login Credentials:**
   - Email address from the table above
   - Corresponding password
4. Click **Login**

---

## 🔒 Security Notes

⚠️ **IMPORTANT:** These are test/demo credentials for development purposes only.

**For Production:**
- Implement proper backend authentication (JWT, OAuth, etc.)
- Use encrypted password storage (bcrypt, argon2)
- Add two-factor authentication (2FA)
- Implement rate limiting and account lockout
- Use HTTPS only
- Regular password rotation policy
- Audit logging for all login attempts

---

## 🛠️ Technical Details

**Authentication System:**
- Location: `/public/js/credentials.js`
- Method: Client-side validation (temporary)
- Session: sessionStorage (30-minute timeout)
- Logout: Available in all module navigation bars

**Stored Session Data:**
- `userEmail` - User's email address
- `userName` - User's full name
- `userRole` - User's role (Director, Admin, Officer, etc.)
- `userDepartment` - Selected department
- `selectedModule` - Current module
- `loginTime` - Login timestamp for session timeout

---

## 📞 Support

For credential issues or password reset:
- Contact: System Administrator
- Email: admin@malfb.gov.vu

---

**Last Updated:** April 5, 2026
**System Version:** 1.0
**Environment:** Development/Test
