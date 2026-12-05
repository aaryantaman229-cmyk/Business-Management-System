using System.ComponentModel.DataAnnotations.Schema;

namespace MaharishiBackend.Models
{
    public class Order
    {
        public int Id { get; set; }

        [Column("customer_id")]
        public int CustomerId { get; set; }

        [Column("order_date")]
        public DateTime OrderDate { get; set; }

        public string Status { get; set; } = "Pending";

        public decimal Total { get; set; }
    }
}