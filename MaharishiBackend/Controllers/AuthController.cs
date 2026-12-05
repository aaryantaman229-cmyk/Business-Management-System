using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MaharishiBackend.Data;
using MaharishiBackend.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace MaharishiBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        private const string SecretKey =
            "Maharishi-Simple-Secret-Key-2026";

        public AuthController(ApplicationDbContext context)
        {
            _context = context;
        }

        // LOGIN
        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] LoginRequest request)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(
                    u => u.Email == request.Email);

            if (user == null)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            using var sha256 = SHA256.Create();

            var passwordBytes =
                Encoding.UTF8.GetBytes(request.Password);

            var hashBytes =
                sha256.ComputeHash(passwordBytes);

            var passwordHash =
                Convert.ToBase64String(hashBytes);

            if (user.PasswordHash != passwordHash)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            // Create JWT token
            var claims = new[]
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    user.Id.ToString()
                ),

                new Claim(
                    ClaimTypes.Name,
                    user.Name
                ),

                new Claim(
                    ClaimTypes.Email,
                    user.Email
                ),

                new Claim(
                    ClaimTypes.Role,
                    user.Role
                ),

                // NEW: Business ID
                new Claim(
                    "BusinessId",
                    user.BusinessId.ToString()
                )
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(SecretKey)
            );

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            var token = new JwtSecurityToken(
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: credentials
            );

            var jwt = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return Ok(new
            {
                message = "Login successful.",

                token = jwt,

                user = new
                {
                    id = user.Id,
                    name = user.Name,
                    email = user.Email,
                    role = user.Role,
                    businessId = user.BusinessId
                }
            });
        }

        // CREATE OWNER ACCOUNT
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] RegisterRequest request)
        {
            var existingUser = await _context.Users
                .FirstOrDefaultAsync(
                    u => u.Email == request.Email);

            if (existingUser != null)
            {
                return BadRequest(new
                {
                    message =
                        "An account with this email already exists."
                });
            }

            // Create business first
            var business = new Business
            {
                BusinessName = request.BusinessName,
                Currency = "NPR"
            };

            _context.Businesses.Add(business);

            await _context.SaveChangesAsync();

            // Hash password
            using var sha256 = SHA256.Create();

            var passwordBytes =
                Encoding.UTF8.GetBytes(request.Password);

            var hashBytes =
                sha256.ComputeHash(passwordBytes);

            var passwordHash =
                Convert.ToBase64String(hashBytes);

            // Create owner
            var user = new User
            {
                BusinessId = business.Id,
                Name = request.Name,
                Email = request.Email,
                PasswordHash = passwordHash,
                Role = "Owner"
            };

            _context.Users.Add(user);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "Owner account created successfully.",

                business = new
                {
                    id = business.Id,
                    name = business.BusinessName
                },

                user = new
                {
                    id = user.Id,
                    name = user.Name,
                    email = user.Email,
                    role = user.Role
                }
            });
        }
    }

    public class LoginRequest
    {
        public string Email { get; set; } = "";

        public string Password { get; set; } = "";
    }

    public class RegisterRequest
    {
        public string Name { get; set; } = "";

        public string Email { get; set; } = "";

        public string Password { get; set; } = "";

        public string BusinessName { get; set; } = "";
    }
}