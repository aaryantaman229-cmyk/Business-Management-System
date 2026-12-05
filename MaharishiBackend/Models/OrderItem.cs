
using System.ComponentModel.DataAnnotations.Schema;

namespace MaharishiBackend.Models
{
    [Table("order_items")]
    public class OrderItem
    {
        public int Id { get; set; }

        [Column("order_id")]
        public int OrderId { get; set; }

        [Column("product_id")]
        public int ProductId { get; set; }

        public int Quantity { get; set; }

        public decimal Price { get; set; }

        public decimal Subtotal { get; set; }
    }
}
