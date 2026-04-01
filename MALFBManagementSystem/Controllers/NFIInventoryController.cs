using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MALFBManagementSystem.Data;
using MALFBManagementSystem.Models;

namespace MALFBManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class NFIInventoryController : ControllerBase
    {
        private readonly AppDbContext _db;

        public NFIInventoryController(AppDbContext db) => _db = db;

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _db.NFIInventoryItems.ToListAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var item = await _db.NFIInventoryItems.FindAsync(id);
            return item is null ? NotFound() : Ok(item);
        }

        [HttpPost]
        public async Task<IActionResult> Create(NFIInventoryItem item)
        {
            _db.NFIInventoryItems.Add(item);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = item.Id }, item);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, NFIInventoryItem payload)
        {
            if (id != payload.Id) return BadRequest();
            var dbItem = await _db.NFIInventoryItems.FindAsync(id);
            if (dbItem is null) return NotFound();

            dbItem.ItemName = payload.ItemName;
            dbItem.Quantity = payload.Quantity;
            dbItem.Location = payload.Location;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var dbItem = await _db.NFIInventoryItems.FindAsync(id);
            if (dbItem is null) return NotFound();
            _db.NFIInventoryItems.Remove(dbItem);
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }
}