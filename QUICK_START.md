# 🚀 Quick Start Guide - Angular to .NET Connection

## ✅ What's Already Set Up in Angular

### Files Created/Updated:
- ✅ `src/services/data.service.ts` - Authentication service with login/register
- ✅ `src/login/login.component.ts` - Updated to call backend API
- ✅ `src/registration/registration.component.ts` - Updated to call backend API
- ✅ `src/interceptors/auth.interceptor.ts` - Auto-adds JWT token to requests
- ✅ `src/app/app.config.ts` - HTTP interceptor configured
- ✅ `src/environments/environment.ts` - API URL configuration

### What Angular Sends to .NET:

**Registration:**
```typescript
POST https://localhost:7248/api/Auth/register
{
  "name": "Gowri",
  "email": "gowri@gmail.com",
  "phone": "9876543210",
  "password": "Test123",
  "accountNumber": "",
  "panNumber": "",
  "memberSince": "2024"
}
```

**Login:**
```typescript
POST https://localhost:7248/api/Auth/login
{
  "email": "gowri@gmail.com",
  "password": "Test123"
}
```

### What Angular Expects from .NET:

**Success Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "name": "Gowri",
    "email": "gowri@gmail.com",
    "phone": "9876543210",
    "accountNumber": "1234567890",
    "panNumber": "ABCDE1234F",
    "memberSince": "2024"
  },
  "message": "Login successful"
}
```

**Error Response:**
```json
{
  "message": "Email already exists"
}
```

## 📋 .NET Backend Checklist

### Step 1: Create Controller
```csharp
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    [HttpPost("register")]
    public IActionResult Register([FromBody] RegisterRequest request)
    {
        // Your logic here
        return Ok(new AuthResponse { ... });
    }

    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        // Your logic here
        return Ok(new AuthResponse { ... });
    }
}
```

### Step 2: Add CORS in Program.cs
```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// After var app = builder.Build();
app.UseCors("AllowAngularApp");
```

### Step 3: Configure JWT (Optional but Recommended)
```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => { ... });
```

## 🧪 Testing Steps

1. **Start .NET Backend**
   ```bash
   cd YourBackendProject
   dotnet run
   ```
   Should run on: `https://localhost:7248`

2. **Start Angular Frontend**
   ```bash
   cd d:\Angular\farms
   npm start
   ```
   Should run on: `http://localhost:4200`

3. **Test Registration**
   - Go to: `http://localhost:4200/registration`
   - Fill form:
     - Name: Gowri
     - Email: gowri@gmail.com
     - Phone: 9876543210
     - Password: Test123
     - Confirm Password: Test123
     - ✓ Accept Terms
   - Click Register
   - Check browser console (F12) for logs

4. **Test Login**
   - Go to: `http://localhost:4200/login`
   - Email: gowri@gmail.com
   - Password: Test123
   - Click Login
   - Should redirect to `/home`

## 🔍 Debugging

### Check Network Tab (F12 → Network)
1. Click on the request (register or login)
2. Check **Request Headers** - should see:
   ```
   Content-Type: application/json
   ```
3. Check **Request Payload** - should see JSON data
4. Check **Response** - should see token and user data
5. Check **Status** - should be 200 OK

### Common Issues

**CORS Error:**
```
Access to XMLHttpRequest at 'https://localhost:7248/api/Auth/login' 
from origin 'http://localhost:4200' has been blocked by CORS policy
```
✅ Fix: Add CORS policy in .NET Program.cs

**404 Not Found:**
```
POST https://localhost:7248/api/Auth/login 404 (Not Found)
```
✅ Fix: Check controller routing and endpoint name

**401 Unauthorized:**
```
POST https://localhost:7248/api/Auth/login 401 (Unauthorized)
```
✅ Fix: Check credentials, password validation logic

**Connection Refused:**
```
POST https://localhost:7248/api/Auth/login net::ERR_CONNECTION_REFUSED
```
✅ Fix: .NET backend is not running

### Check Browser Console
Look for:
- `Registration successful` or `Login successful` - ✅ Good!
- Error messages - 🔍 Debug using error details

### Check localStorage
Open console (F12) and type:
```javascript
localStorage.getItem('auth_token')
localStorage.getItem('current_user')
```
Should see token and user data after successful login.

## 📁 Project Structure

```
Angular Project (d:\Angular\farms)
├── src/
│   ├── services/
│   │   └── data.service.ts          ← Authentication logic
│   ├── interceptors/
│   │   └── auth.interceptor.ts      ← Auto-add JWT token
│   ├── login/
│   │   └── login.component.ts       ← Login form
│   ├── registration/
│   │   └── registration.component.ts ← Registration form
│   ├── environments/
│   │   ├── environment.ts           ← API URL config
│   │   └── environment.prod.ts      ← Production config
│   └── app/
│       └── app.config.ts            ← HTTP interceptor setup

.NET Project
├── Controllers/
│   └── AuthController.cs            ← Login/Register endpoints
├── Models/
│   └── AuthModels.cs                ← Request/Response models
├── Program.cs                       ← CORS + JWT config
└── appsettings.json                 ← JWT secrets
```

## 🎯 Next Steps

1. ✅ Verify .NET backend is running
2. ✅ Test registration endpoint
3. ✅ Test login endpoint
4. ✅ Check localStorage for token
5. 🔒 Add password hashing (BCrypt)
6. 🔒 Add database integration (Entity Framework)
7. 🔒 Add route guards for protected pages
8. 🔄 Add token refresh mechanism

## 💡 Pro Tips

- Use browser DevTools Network tab to debug API calls
- Check both Angular console and .NET console for errors
- Test API endpoints with Postman first
- Always hash passwords before storing
- Use HTTPS in production
- Never commit JWT secrets to git

---

**Need Help?**
1. Check `BACKEND_INTEGRATION.md` for detailed guide
2. Check `DOTNET_COMPLETE_EXAMPLE.cs` for full code examples
3. Check browser console and network tab for errors
