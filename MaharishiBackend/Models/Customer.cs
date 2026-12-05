namespace MaharishiBackend.Models
{
    public class Customer
    {
        public int Id { get; set; }

        public string Name { get; set; } = "";

        public string? Phone { get; set; }

        public string? Email { get; set; }

        public DateTime? Joined { get; set; }

        public string Status { get; set; } = "Active";
    }
}