using Microsoft.EntityFrameworkCore;
using MaharishiBackend.Models;

namespace MaharishiBackend.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(
            DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Product> Products { get; set; }

        public DbSet<Customer> Customers { get; set; }

        public DbSet<Order> Orders { get; set; }

        public DbSet<OrderItem> OrderItems { get; set; }

        public DbSet<User> Users { get; set; }

        public DbSet<Business> Businesses { get; set; }

        protected override void OnModelCreating(
            ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Product>()
                .ToTable("products");

            modelBuilder.Entity<Customer>()
                .ToTable("customers");

            modelBuilder.Entity<User>()
                .ToTable("users");

            modelBuilder.Entity<User>()
                .Property(u => u.BusinessId)
                .HasColumnName("business_id");

            modelBuilder.Entity<Business>()
                .ToTable("businesses");

            modelBuilder.Entity<Business>()
                .Property(b => b.BusinessName)
                .HasColumnName("business_name");

            modelBuilder.Entity<Business>()
                .Property(b => b.LogoUrl)
                .HasColumnName("logo_url");

            modelBuilder.Entity<Business>()
                .Property(b => b.CreatedAt)
                .HasColumnName("created_at");

            base.OnModelCreating(modelBuilder);
        }
    }
}