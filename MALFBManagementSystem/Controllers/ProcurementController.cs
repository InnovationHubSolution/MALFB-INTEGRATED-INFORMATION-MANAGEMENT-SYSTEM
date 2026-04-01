using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MALFBManagementSystem.Data;
using MALFBManagementSystem.Models;

namespace MALFBManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProcurementController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ProcurementController(AppDbContext db) => _db = db;

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _db.ProcurementOrders.ToListAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var order = await _db.ProcurementOrders.FindAsync(id);
            return order is null ? NotFound() : Ok(order);
        }

        [HttpPost]
        public async Task<IActionResult> Create(ProcurementOrder order)
        {
            _db.ProcurementOrders.Add(order);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = order.Id }, order);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, ProcurementOrder payload)
        {
            if (id != payload.Id) return BadRequest();
            var dbOrder = await _db.ProcurementOrders.FindAsync(id);
            if (dbOrder is null) return NotFound();

            dbOrder.SourceFarm = payload.SourceFarm;
            dbOrder.DestinationDepartment = payload.DestinationDepartment;
            dbOrder.Amount = payload.Amount;
            dbOrder.Status = payload.Status;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var dbOrder = await _db.ProcurementOrders.FindAsync(id);
            if (dbOrder is null) return NotFound();
            _db.ProcurementOrders.Remove(dbOrder);
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }
}