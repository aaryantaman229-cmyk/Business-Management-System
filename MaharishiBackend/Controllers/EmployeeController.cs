using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MaharishiBackend.Data;
using MaharishiBackend.Models;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace MaharishiBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class EmployeeController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EmployeeController(ApplicationDbContext context)
        {
            _context = context;
        }

        // =========================
        // GET ALL EMPLOYEES
        // =========================

        [HttpGet]
        public async Task<IActionResult> GetEmployees()
        {
            var businessId = GetBusinessId();

            if (businessId == null)
                return Unauthorized();

            var employees = await _context.Users
                .Where(u =>
                    u.BusinessId == businessId.Value &&
                    u.Role != "Owner")
                .Select(u => new
                {
                    u.Id,
                    u.Name,
                    u.Email,
                    u.Role,
                    u.IsActive,
                    u.BusinessId
                })
                .ToListAsync();

            return Ok(employees);
        }

        // =========================
        // ADD EMPLOYEE
        // =========================

        [HttpPost]
        public async Task<IActionResult> AddEmployee(
            [FromBody] EmployeeRequest request)
        {
            var businessId = GetBusinessId();

            if (businessId == null)
                return Unauthorized();

            var currentUser = await GetCurrentUser();

            if (currentUser == null || currentUser.Role != "Owner")
                return Forbid();

            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == request.Email);

            if (existingUser != null)
            {
                return BadRequest(new
                {
                    message = "An account with this email already exists."
                });
            }

            if (request.Role != "Manager" &&
                request.Role != "Staff")
            {
                return BadRequest(new
                {
                    message = "Role must be Manager or Staff."
                });
            }

            using var sha256 = SHA256.Create();

            var passwordBytes =
                Encoding.UTF8.GetBytes(request.Password);

            var hashBytes =
                sha256.ComputeHash(passwordBytes);

            var passwordHash =
                Convert.ToBase64String(hashBytes);

            var employee = new User
            {
                BusinessId = businessId.Value,
                Name = request.Name,
                Email = request.Email,
                PasswordHash = passwordHash,
                Role = request.Role,
                IsActive = true
            };

            _context.Users.Add(employee);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Employee created successfully.",
                employee = new
                {
                    employee.Id,
                    employee.Name,
                    employee.Email,
                    employee.Role,
                    employee.IsActive
                }
            });
        }

        // =========================
        // UPDATE EMPLOYEE
        // =========================

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEmployee(
            int id,
            [FromBody] UpdateEmployeeRequest request)
        {
            var businessId = GetBusinessId();

            if (businessId == null)
                return Unauthorized();

            var currentUser = await GetCurrentUser();

            if (currentUser == null || currentUser.Role != "Owner")
                return Forbid();

            var employee = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.Id == id &&
                    u.BusinessId == businessId.Value &&
                    u.Role != "Owner");

            if (employee == null)
            {
                return NotFound(new
                {
                    message = "Employee not found."
                });
            }

            if (request.Role != "Manager" &&
                request.Role != "Staff")
            {
                return BadRequest(new
                {
                    message = "Role must be Manager or Staff."
                });
            }

            employee.Name = request.Name;
            employee.Email = request.Email;
            employee.Role = request.Role;
            employee.IsActive = request.IsActive;

            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                using var sha256 = SHA256.Create();

                var passwordBytes =
                    Encoding.UTF8.GetBytes(request.Password);

                var hashBytes =
                    sha256.ComputeHash(passwordBytes);

                employee.PasswordHash =
                    Convert.ToBase64String(hashBytes);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Employee updated successfully."
            });
        }

        // =========================
        // DELETE EMPLOYEE
        // =========================

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            var businessId = GetBusinessId();

            if (businessId == null)
                return Unauthorized();

            var currentUser = await GetCurrentUser();

            if (currentUser == null || currentUser.Role != "Owner")
                return Forbid();

            var employee = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.Id == id &&
                    u.BusinessId == businessId.Value &&
                    u.Role != "Owner");

            if (employee == null)
            {
                return NotFound(new
                {
                    message = "Employee not found."
                });
            }

            _context.Users.Remove(employee);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Employee deleted successfully."
            });
        }

        // =========================
        // GET CURRENT USER
        // =========================

        private async Task<User?> GetCurrentUser()
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return null;

            return await _context.Users
                .FirstOrDefaultAsync(u => u.Id == userId);
        }

        // =========================
        // GET BUSINESS ID
        // =========================

        private int? GetBusinessId()
        {
            var businessIdClaim =
                User.FindFirst("BusinessId")?.Value;

            if (!int.TryParse(
                    businessIdClaim,
                    out int businessId))
            {
                return null;
            }

            return businessId;
        }
    }

    // =========================
    // REQUEST MODELS
    // =========================

    public class EmployeeRequest
    {
        public string Name { get; set; } = "";

        public string Email { get; set; } = "";

        public string Password { get; set; } = "";

        public string Role { get; set; } = "Staff";
    }

    public class UpdateEmployeeRequest
    {
        public string Name { get; set; } = "";

        public string Email { get; set; } = "";

        public string Password { get; set; } = "";

        public string Role { get; set; } = "Staff";

        public bool IsActive { get; set; } = true;
    }
}