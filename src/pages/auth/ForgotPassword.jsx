import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ✅ ForgotPassword يوجه مباشرة لـ RequestReset
export default function ForgotPassword() {
const navigate = useNavigate();
useEffect(() => {
navigate("/request-reset", { replace: true });
}, []);
return null;
}