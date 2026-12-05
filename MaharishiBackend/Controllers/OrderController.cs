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
    public class OrderController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrderController(ApplicationDbContext context)
        {
            _context = context;
        }

        // =========================================================
        // GET ORDERS
        // =========================================================

        [HttpGet]
        public async Task<IActionResult> GetOrders()
        {
            var orders =
                await (
                    from order in _context.Orders

                    join item in _context.OrderItems
                        on order.Id equals item.OrderId
                        into orderItems

                    from item in orderItems
                        .DefaultIfEmpty()

                    join product in _context.Products
                        on item.ProductId equals product.Id
                        into products

                    from product in products
                        .DefaultIfEmpty()

                    select new
                    {
                        id = order.Id,

                        customerId =
                            order.CustomerId,

                        orderDate =
                            order.OrderDate,

                        status =
                            order.Status,

                        total =
                            order.Total,

                        productId =
                            item != null
                                ? item.ProductId
                                : 0,

                        quantity =
                            item != null
                                ? item.Quantity
                                : 0,

                        price =
                            item != null
                                ? item.Price
                                : 0,

                        subtotal =
                            item != null
                                ? item.Subtotal
                                : 0,

                        productName =
                            product != null
                                ? product.Name
                                : ""
                    }
                )
                .ToListAsync();

            return Ok(orders);
        }

        // =========================================================
        // CREATE ORDER
        // =========================================================

        [HttpPost]
        public async Task<IActionResult> AddOrder(
            [FromBody] CreateOrderRequest request)
        {
            if (request == null)
            {
                return BadRequest("Order data is required.");
            }

            // -----------------------------------------------------
            // FIND PRODUCT
            // -----------------------------------------------------

            var product =
                await _context.Products
                    .FirstOrDefaultAsync(
                        p => p.Id == request.ProductId
                    );

            if (product == null)
            {
                return BadRequest(
                    "Product not found."
                );
            }

            // -----------------------------------------------------
            // STOCK CHECK
            // -----------------------------------------------------

            if (
                request.Status != "Cancelled" &&
                request.Quantity > product.Stock
            )
            {
                return BadRequest(
                    $"Only {product.Stock} item(s) available in stock."
                );
            }

            // -----------------------------------------------------
            // FIND OR CREATE CUSTOMER
            // -----------------------------------------------------

            int customerId =
                request.CustomerId;

            Customer? customer = null;

            if (customerId > 0)
            {
                customer =
                    await _context.Customers
                        .FirstOrDefaultAsync(
                            c => c.Id == customerId
                        );
            }

            if (customer == null)
            {
                customer =
                    await _context.Customers
                        .FirstOrDefaultAsync(
                            c =>
                                c.Name.ToLower() ==
                                request.CustomerName
                                    .Trim()
                                    .ToLower()
                        );
            }

            if (customer == null)
            {
                customer = new Customer
                {
                    Name =
                        request.CustomerName.Trim(),

                    Phone =
                        request.CustomerPhone,

                    Email =
                        request.CustomerEmail,

                    Joined =
                        DateTime.Now,

                    Status =
                        "Active"
                };

                _context.Customers.Add(customer);

                await _context.SaveChangesAsync();
            }
            else
            {
                if (!string.IsNullOrWhiteSpace(
                    request.CustomerPhone))
                {
                    customer.Phone =
                        request.CustomerPhone;
                }

                if (!string.IsNullOrWhiteSpace(
                    request.CustomerEmail))
                {
                    customer.Email =
                        request.CustomerEmail;
                }

                await _context.SaveChangesAsync();

                customerId =
                    customer.Id;
            }

            // -----------------------------------------------------
            // CREATE ORDER
            // -----------------------------------------------------

            var total =
                product.Price *
                request.Quantity;

            var order =
                new Order
                {
                    CustomerId =
                        customer.Id,

                    OrderDate =
                        request.OrderDate,

                    Status =
                        request.Status,

                    Total =
                        total
                };

            _context.Orders.Add(order);

            await _context.SaveChangesAsync();

            // -----------------------------------------------------
            // CREATE ORDER ITEM
            // -----------------------------------------------------

            var orderItem =
                new OrderItem
                {
                    OrderId =
                        order.Id,

                    ProductId =
                        product.Id,

                    Quantity =
                        request.Quantity,

                    Price =
                        product.Price,

                    Subtotal =
                        total
                };

            _context.OrderItems.Add(orderItem);

            // -----------------------------------------------------
            // REDUCE STOCK
            // -----------------------------------------------------

            if (request.Status != "Cancelled")
            {
                product.Stock -=
                    request.Quantity;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                id = order.Id,
                customerId = order.CustomerId,
                orderDate = order.OrderDate,
                status = order.Status,
                total = order.Total,
                productId = orderItem.ProductId,
                quantity = orderItem.Quantity,
                price = orderItem.Price,
                subtotal = orderItem.Subtotal,
                productName = product.Name
            });
        }

        // =========================================================
        // UPDATE ORDER
        // =========================================================

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateOrder(
            int id,
            [FromBody] UpdateOrderRequest request)
        {
            if (request == null)
            {
                return BadRequest(
                    "Order data is required."
                );
            }

            // -----------------------------------------------------
            // FIND ORDER
            // -----------------------------------------------------

            var order =
                await _context.Orders
                    .FirstOrDefaultAsync(
                        o => o.Id == id
                    );

            if (order == null)
            {
                return NotFound(
                    "Order not found."
                );
            }

            // -----------------------------------------------------
            // FIND ORDER ITEM
            // -----------------------------------------------------

            var orderItem =
                await _context.OrderItems
                    .FirstOrDefaultAsync(
                        oi => oi.OrderId == id
                    );

            if (orderItem == null)
            {
                return BadRequest(
                    "This order has no order_items record."
                );
            }

            // -----------------------------------------------------
            // FIND CUSTOMER
            // -----------------------------------------------------

            var customer =
                await _context.Customers
                    .FirstOrDefaultAsync(
                        c => c.Id == request.CustomerId
                    );

            if (customer == null)
            {
                return BadRequest(
                    "Customer not found."
                );
            }

            // -----------------------------------------------------
            // FIND OLD PRODUCT
            // -----------------------------------------------------

            var oldProduct =
                await _context.Products
                    .FirstOrDefaultAsync(
                        p => p.Id == orderItem.ProductId
                    );

            if (oldProduct == null)
            {
                return BadRequest(
                    "Old product for this order was not found."
                );
            }

            // -----------------------------------------------------
            // FIND NEW PRODUCT
            // -----------------------------------------------------

            var newProduct =
                await _context.Products
                    .FirstOrDefaultAsync(
                        p => p.Id == request.ProductId
                    );

            if (newProduct == null)
            {
                return BadRequest(
                    "Selected product was not found."
                );
            }

            // -----------------------------------------------------
            // SAVE OLD VALUES
            // -----------------------------------------------------

            int oldQuantity =
                orderItem.Quantity;

            bool oldCancelled =
                order.Status == "Cancelled";

            bool newCancelled =
                request.Status == "Cancelled";

            // -----------------------------------------------------
            // RESTORE OLD PRODUCT STOCK
            // -----------------------------------------------------

            if (!oldCancelled)
            {
                oldProduct.Stock +=
                    oldQuantity;
            }

            // -----------------------------------------------------
            // CHECK NEW PRODUCT STOCK
            // -----------------------------------------------------

            if (!newCancelled)
            {
                if (
                    request.Quantity >
                    newProduct.Stock
                )
                {
                    // Restore old stock because
                    // the update is being rejected.

                    if (!oldCancelled)
                    {
                        oldProduct.Stock -=
                            oldQuantity;
                    }

                    return BadRequest(
                        $"Only {newProduct.Stock} item(s) available in stock."
                    );
                }

                newProduct.Stock -=
                    request.Quantity;
            }

            // -----------------------------------------------------
            // UPDATE ORDER
            // -----------------------------------------------------

            order.CustomerId =
                request.CustomerId;

            order.OrderDate =
                request.OrderDate;

            order.Status =
                request.Status;

            order.Total =
                newProduct.Price *
                request.Quantity;

            // -----------------------------------------------------
            // UPDATE ORDER ITEM
            // -----------------------------------------------------

            orderItem.ProductId =
                newProduct.Id;

            orderItem.Quantity =
                request.Quantity;

            orderItem.Price =
                newProduct.Price;

            orderItem.Subtotal =
                newProduct.Price *
                request.Quantity;

            // -----------------------------------------------------
            // SAVE EVERYTHING
            // -----------------------------------------------------

            await _context.SaveChangesAsync();

            // -----------------------------------------------------
            // RETURN UPDATED ORDER
            // -----------------------------------------------------

            return Ok(new
            {
                id = order.Id,

                customerId =
                    order.CustomerId,

                orderDate =
                    order.OrderDate,

                status =
                    order.Status,

                total =
                    order.Total,

                productId =
                    orderItem.ProductId,

                quantity =
                    orderItem.Quantity,

                price =
                    orderItem.Price,

                subtotal =
                    orderItem.Subtotal,

                productName =
                    newProduct.Name
            });
        }
// =========================================================
// DELETE ORDER
// =========================================================

[HttpDelete("{id}")]
public async Task<IActionResult> DeleteOrder(int id)
{
    try
    {
        // -----------------------------------------------------
        // FIND ORDER
        // -----------------------------------------------------

        var order = await _context.Orders
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order == null)
        {
            return NotFound(
                $"Order with ID {id} was not found."
            );
        }

        // -----------------------------------------------------
        // FIND ALL ORDER ITEMS
        // -----------------------------------------------------

        var orderItems = await _context.OrderItems
            .Where(oi => oi.OrderId == id)
            .ToListAsync();

        // -----------------------------------------------------
        // RESTORE PRODUCT STOCK
        // -----------------------------------------------------

        if (order.Status != "Cancelled")
        {
            foreach (var orderItem in orderItems)
            {
                var product = await _context.Products
                    .FirstOrDefaultAsync(
                        p => p.Id == orderItem.ProductId
                    );

                if (product != null)
                {
                    product.Stock += orderItem.Quantity;
                }
            }
        }

        // -----------------------------------------------------
        // DELETE ALL ORDER ITEMS FIRST
        // -----------------------------------------------------

        if (orderItems.Count > 0)
        {
            _context.OrderItems.RemoveRange(orderItems);

            await _context.SaveChangesAsync();
        }

        // -----------------------------------------------------
        // DELETE ORDER
        // -----------------------------------------------------

        _context.Orders.Remove(order);

        await _context.SaveChangesAsync();

        // -----------------------------------------------------
        // VERIFY ORDER IS ACTUALLY GONE
        // -----------------------------------------------------

        var deletedOrder = await _context.Orders
            .FirstOrDefaultAsync(o => o.Id == id);

        if (deletedOrder != null)
        {
            return StatusCode(
                500,
                $"Order {id} could not be deleted from the database."
            );
        }

        return NoContent();
    }
    catch (Exception ex)
    {
        Console.WriteLine(
            $"DELETE ORDER ERROR: {ex.Message}"
        );

        Console.WriteLine(
            $"DELETE ORDER INNER ERROR: {ex.InnerException?.Message}"
        );

        return StatusCode(
            500,
            $"Could not delete order {id}. Database error: {ex.Message}"
        );
    }
}
    }

    // =============================================================
    // CREATE ORDER REQUEST
    // =============================================================

    public class CreateOrderRequest
    {
        public int CustomerId { get; set; }

        public string CustomerName { get; set; } = "";

        public string? CustomerPhone { get; set; }

        public string? CustomerEmail { get; set; }

        public DateTime OrderDate { get; set; }

        public string Status { get; set; } = "Pending";

        public int ProductId { get; set; }

        public int Quantity { get; set; }
    }

    // =============================================================
    // UPDATE ORDER REQUEST
    // =============================================================

    public class UpdateOrderRequest
    {
        public int CustomerId { get; set; }

        public DateTime OrderDate { get; set; }

        public string Status { get; set; } = "Pending";

        public decimal Total { get; set; }

        public int ProductId { get; set; }

        public int Quantity { get; set; }
    }
}