using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add a basic in-memory DB context for MVP (tasks, procurement, inventory)
builder.Services.AddDbContext<MALFBManagementSystem.Data.AppDbContext>(options =>
    options.UseInMemoryDatabase("MALFBDB"));

// Background service for overdue task detection
builder.Services.AddHostedService<MALFBManagementSystem.Services.OverdueTaskMonitorService>();

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseHttpsRedirection();

app.MapControllers();

app.Run();

namespace MALFBManagementSystem.Data
{
    using Microsoft.EntityFrameworkCore;

    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Models.TaskItem> TaskItems => Set<Models.TaskItem>();
        public DbSet<Models.TaskNotification> TaskNotifications => Set<Models.TaskNotification>();
        public DbSet<Models.ProcurementOrder> ProcurementOrders => Set<Models.ProcurementOrder>();
        public DbSet<Models.NFIInventoryItem> NFIInventoryItems => Set<Models.NFIInventoryItem>();
    }
}

namespace MALFBManagementSystem.Models
{
    public enum TaskStatus { New, InProgress, Completed, Overdue, Cancelled }

    public class TaskItem
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Department { get; set; } = string.Empty;
        public string AssignedTo { get; set; } = string.Empty;
        public DateTime DueDate { get; set; }
        public TaskStatus Status { get; set; } = TaskStatus.New;
        public int ProgressPercentage { get; set; }
        public string? AttachmentUrl { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }

    public class TaskNotification
    {
        public int Id { get; set; }
        public int TaskItemId { get; set; }
        public string Message { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsSent { get; set; } = false;
    }

    public class ProcurementOrder
    {
        public int Id { get; set; }
        public string SourceFarm { get; set; } = string.Empty;
        public string DestinationDepartment { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Status { get; set; } = "Pending";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class NFIInventoryItem
    {
        public int Id { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public string Location { get; set; } = string.Empty;
        public bool LowStockAlert => Quantity <= 10;
    }
}

namespace MALFBManagementSystem.Services
{
    using Microsoft.EntityFrameworkCore;
    using MALFBManagementSystem.Data;
    using MALFBManagementSystem.Models;

    public class OverdueTaskMonitorService : BackgroundService
    {
        private readonly IServiceProvider _provider;

        public OverdueTaskMonitorService(IServiceProvider provider)
        {
            _provider = provider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    using var scope = _provider.CreateScope();
                    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                    var overdueTasks = await db.TaskItems
                        .Where(t => t.Status != TaskStatus.Completed && t.Status != TaskStatus.Cancelled && t.DueDate < DateTime.UtcNow)
                        .ToListAsync(stoppingToken);

                    foreach (var task in overdueTasks)
                    {
                        if (task.Status != TaskStatus.Overdue)
                        {
                            task.Status = TaskStatus.Overdue;
                            task.UpdatedAt = DateTime.UtcNow;
                            db.TaskNotifications.Add(new TaskNotification
                            {
                                TaskItemId = task.Id,
                                Message = $"Task '{task.Title}' is overdue.",
                                CreatedAt = DateTime.UtcNow,
                                IsSent = false
                            });
                        }
                    }

                    await db.SaveChangesAsync(stoppingToken);
                }
                catch
                {
                    // Logging omitted for brevity in MVP.
                }

                await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
            }
        }
    }
}