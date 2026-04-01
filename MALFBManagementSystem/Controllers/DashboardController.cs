using Microsoft.AspNetCore.Mvc;
using MALFBManagementSystem.Data;

namespace MALFBManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _db;

        public DashboardController(AppDbContext db) => _db = db;

        [HttpGet("summary")]
        public IActionResult Summary()
        {
            var tasks = _db.TaskItems.ToList();
            var orders = _db.ProcurementOrders.ToList();
            var inventory = _db.NFIInventoryItems.ToList();

            return Ok(new
            {
                taskSummary = new
                {
                    total = tasks.Count,
                    completed = tasks.Count(t => t.Status == Models.TaskStatus.Completed),
                    pending = tasks.Count(t => t.Status != Models.TaskStatus.Completed && t.Status != Models.TaskStatus.Cancelled),
                    overdue = tasks.Count(t => t.Status == Models.TaskStatus.Overdue || (t.DueDate < DateTime.UtcNow && t.Status != Models.TaskStatus.Completed))
                },
                procurementSummary = new
                {
                    total = orders.Count,
                    open = orders.Count(o => o.Status != "Completed" && o.Status != "Cancelled"),
                    completed = orders.Count(o => o.Status == "Completed")
                },
                inventorySummary = new
                {
                    itemCount = inventory.Count,
                    lowStock = inventory.Count(i => i.LowStockAlert)
                }
            });
        }
    }
}