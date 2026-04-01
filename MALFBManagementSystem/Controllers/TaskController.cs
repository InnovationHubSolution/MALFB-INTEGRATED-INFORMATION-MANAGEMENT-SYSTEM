using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MALFBManagementSystem.Data;
using MALFBManagementSystem.Models;

namespace MALFBManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TasksController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IWebHostEnvironment _env;

        public TasksController(AppDbContext db, IWebHostEnvironment env)
        {
            _db = db;
            _env = env;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _db.TaskItems.ToListAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var task = await _db.TaskItems.FindAsync(id);
            return task is null ? NotFound() : Ok(task);
        }

        [HttpPost]
        public async Task<IActionResult> Create(TaskItem task)
        {
            _db.TaskItems.Add(task);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = task.Id }, task);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, TaskItem payload)
        {
            if (id != payload.Id) return BadRequest();
            var dbTask = await _db.TaskItems.FindAsync(id);
            if (dbTask is null) return NotFound();

            dbTask.Title = payload.Title;
            dbTask.Department = payload.Department;
            dbTask.AssignedTo = payload.AssignedTo;
            dbTask.DueDate = payload.DueDate;
            dbTask.Status = payload.Status;
            dbTask.ProgressPercentage = payload.ProgressPercentage;
            dbTask.AttachmentUrl = payload.AttachmentUrl;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var dbTask = await _db.TaskItems.FindAsync(id);
            if (dbTask is null) return NotFound();
            _db.TaskItems.Remove(dbTask);
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> Dashboard()
        {
            var tasks = await _db.TaskItems.ToListAsync();
            var total = tasks.Count;
            var completed = tasks.Count(t => t.Status == TaskStatus.Completed);
            var overdue = tasks.Count(t => t.Status == TaskStatus.Overdue || (t.DueDate < DateTime.UtcNow && t.Status != TaskStatus.Completed));
            var pending = tasks.Count(t => t.Status != TaskStatus.Completed && t.Status != TaskStatus.Cancelled);

            var byDept = tasks
                .GroupBy(t => t.Department)
                .ToDictionary(g => g.Key, g => new
                {
                    Total = g.Count(),
                    Completed = g.Count(t => t.Status == TaskStatus.Completed),
                    Overdue = g.Count(t => t.Status == TaskStatus.Overdue || (t.DueDate < DateTime.UtcNow && t.Status != TaskStatus.Completed))
                });

            return Ok(new { total, completed, pending, overdue, byDept });
        }

        [HttpGet("overdue")]
        public async Task<IActionResult> GetOverdue()
        {
            var overdueTasks = await _db.TaskItems
                .Where(t => t.Status == TaskStatus.Overdue || (t.DueDate < DateTime.UtcNow && t.Status != TaskStatus.Completed))
                .ToListAsync();
            return Ok(overdueTasks);
        }

        [HttpGet("notifications")]
        public async Task<IActionResult> GetNotifications()
        {
            var notifications = await _db.TaskNotifications
                .OrderByDescending(n => n.CreatedAt)
                .Select(n => new { n.Id, n.TaskItemId, n.Message, n.CreatedAt, n.IsSent })
                .ToListAsync();
            return Ok(notifications);
        }

        [HttpPost("notifications/{id}/mark-sent")]
        public async Task<IActionResult> MarkNotificationSent(int id)
        {
            var notification = await _db.TaskNotifications.FindAsync(id);
            if (notification is null) return NotFound();
            notification.IsSent = true;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("{id}/attachment")]
        public async Task<IActionResult> UploadAttachment(int id, IFormFile file)
        {
            var task = await _db.TaskItems.FindAsync(id);
            if (task is null) return NotFound();
            if (file == null || file.Length == 0) return BadRequest("File required");

            var uploads = Path.Combine(_env.ContentRootPath, "uploads");
            Directory.CreateDirectory(uploads);

            var filePath = Path.Combine(uploads, $"task_{id}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}");
            await using var stream = System.IO.File.Create(filePath);
            await file.CopyToAsync(stream);

            task.AttachmentUrl = $"/uploads/{Path.GetFileName(filePath)}";
            task.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(new { task.Id, task.AttachmentUrl });
        }
    }
}