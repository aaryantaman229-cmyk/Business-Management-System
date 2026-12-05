using MaharishiBackend.Data;
using MaharishiBackend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MaharishiBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OrderItemController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrderItemController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/OrderItem
        [HttpGet]
        public async Task<IActionResult> GetOrderItems()
        {
            var orderItems = await _context.OrderItems.ToListAsync();

            return Ok(orderItems);
        }

        // GET: api/OrderItem/order/5
        [HttpGet("order/{orderId}")]
        public async Task<IActionResult> GetItemsByOrder(int orderId)
        {
            var orderItems = await _context.OrderItems
                .Where(item => item.OrderId == orderId)
                .ToListAsync();

            return Ok(orderItems);
        }

        // POST: api/OrderItem
        [HttpPost]
        public async Task<IActionResult> AddOrderItem(
            [FromBody] OrderItem orderItem)
        {
            _context.OrderItems.Add(orderItem);

            await _context.SaveChangesAsync();

            return Ok(orderItem);
        }

        // DELETE: api/OrderItem/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOrderItem(int id)
        {
            var orderItem =
                await _context.OrderItems.FindAsync(id);

            if (orderItem == null)
            {
                return NotFound();
            }

            _context.OrderItems.Remove(orderItem);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}