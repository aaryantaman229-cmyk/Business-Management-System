namespace MaharishiBackend.Models
{
    public class Business
    {
        public int Id { get; set; }

        public string BusinessName { get; set; } = "";

        public string? LogoUrl { get; set; }

        public string Currency { get; set; } = "NPR";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}