    # Replace Supabase Auth with Nodemailer + JWT Auth

## Steps
- [x] 1. Create `server/authStore.js` — JSON-file user store (email, hashed password, name, phone, role)
- [x] 2. Create `server/routes/auth.js` — register, login, verify-code, me, logout endpoints
- [x] 3. Update `server/index.js` — mount auth routes, add JWT middleware, service-role client
- [x] 4. Install `jsonwebtoken` + `bcryptjs` dependencies
- [x] 5. Create `src/services/authService.js` — client API wrapper
- [x] 6. Rewrite `src/context/AuthContext.jsx` — use new JWT auth endpoints
- [x] 7. Update `src/services/apiClient.js` — send JWT as bearer token
- [x] 8. Update `src/pages/auth/Login.jsx` — email+password login flow
- [x] 9. Update `src/pages/auth/Register.jsx` — email+password register flow
- [x] 10. Update `src/pages/admin/AdminLogin.jsx` — admin login via new API
- [x] 11. Update `src/components/RequireAdmin.jsx` — use useAuth() instead of supabase
- [x] 12. Remove/handle `AuthCallback.jsx` and `GoogleButton.jsx`
- [x] 13. Test the full flow
