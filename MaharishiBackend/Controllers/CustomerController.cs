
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
    public class CustomerController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CustomerController(ApplicationDbContext context)
        {
            _context = context;
        }


        // GET ALL CUSTOMERS
        [HttpGet]
        public async Task<IActionResult> GetCustomers()
        {
            var customers =
                await _context.Customers
                    .ToListAsync();

            return Ok(customers);
        }


        // CREATE CUSTOMER
        [HttpPost]
        public async Task<IActionResult> CreateCustomer(
            Customer customer)
        {
            customer.Id = 0;

            _context.Customers.Add(customer);

            await _context.SaveChangesAsync();

            return Ok(customer);
        }


        // UPDATE CUSTOMER
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCustomer(
            int id,
            Customer customer)
        {
            var existingCustomer =
                await _context.Customers
                    .FindAsync(id);

            if (existingCustomer == null)
            {
                return NotFound(
                    "Customer not found."
                );
            }

            existingCustomer.Name =
                customer.Name;

            existingCustomer.Phone =
                customer.Phone;

            existingCustomer.Email =
                customer.Email;

            existingCustomer.Joined =
                customer.Joined;

            existingCustomer.Status =
                customer.Status;

            await _context.SaveChangesAsync();

            return Ok(existingCustomer);
        }


        // DELETE CUSTOMER
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCustomer(
            int id)
        {
            try
            {
                Console.WriteLine(
                    $"CUSTOMER DELETE REQUEST RECEIVED: {id}"
                );


                // CHECK CUSTOMER EXISTS
                var customerExists =
                    await _context.Customers
                        .AnyAsync(c => c.Id == id);

                if (!customerExists)
                {
                    Console.WriteLine(
                        $"CUSTOMER NOT FOUND: {id}"
                    );

                    return NotFound(
                        "Customer not found."
                    );
                }


                // CHECK WHETHER CUSTOMER HAS ORDERS
                var hasOrders =
                    await _context.Orders
                        .AnyAsync(
                            o => o.CustomerId == id
                        );

                if (hasOrders)
                {
                    Console.WriteLine(
                        $"CUSTOMER HAS ORDERS: {id}"
                    );

                    return Conflict(
                        "This customer cannot be deleted because they have existing orders. Delete or reassign the orders first."
                    );
                }


                // DELETE DIRECTLY FROM DATABASE
                var deletedRows =
                    await _context.Database
                        .ExecuteSqlInterpolatedAsync(
                            $"DELETE FROM customers WHERE id = {id}"
                        );


                Console.WriteLine(
                    $"CUSTOMER DELETE ROWS AFFECTED: {deletedRows}"
                );


                if (deletedRows == 0)
                {
                    return NotFound(
                        "Customer could not be deleted."
                    );
                }


                return Ok(new
                {
                    message =
                        "Customer deleted successfully.",

                    customerId = id,

                    rowsDeleted = deletedRows
                });
            }
            catch (DbUpdateException error)
            {
                Console.WriteLine(
                    "CUSTOMER DELETE DATABASE ERROR:"
                );

                Console.WriteLine(
                    error.ToString()
                );

                return Conflict(
                    "Customer could not be deleted because this customer is connected to existing business records."
                );
            }
            catch (Exception error)
            {
                Console.WriteLine(
                    "CUSTOMER DELETE ERROR:"
                );

                Console.WriteLine(
                    error.ToString()
                );

                return StatusCode(
                    500,
                    "An error occurred while deleting the customer."
                );
            }
        }
    }
}
