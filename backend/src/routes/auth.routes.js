const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../middleware/auth.middleware");

const {
  register,
  login,
  bootstrapAdmin,
  getUsers,
  updateUserRole,
  createBankUser,
  changePassword,
  suspendUser
} = require("../controllers/auth.controller");

router.post("/register", register);
router.post("/login", login);
router.post("/bootstrap-admin", bootstrapAdmin);
router.get("/users", authenticateToken, authorizeRoles("admin"), getUsers);
router.patch("/users/:id/role", authenticateToken, authorizeRoles("admin"), updateUserRole);
router.post("/banks", authenticateToken, authorizeRoles("admin"), createBankUser);
router.patch("/change-password", authenticateToken, changePassword);
router.patch("/users/:id/suspend", authenticateToken, authorizeRoles("admin", "bank"), suspendUser);

module.exports = router;
