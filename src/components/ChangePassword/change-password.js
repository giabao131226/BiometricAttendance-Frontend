
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    LockKeyhole,
    ShieldCheck,
    Eye,
    EyeOff,
    KeyRound
} from "lucide-react";
import SwalAlert from "../SwalAlert/swal-alert";
import "./change-password.css";

export default function ChangePassword() {
    const navigate = useNavigate();
    const apiUrl = process.env.REACT_APP_BACKEND_URL;
    const email = "dobao13122006@gmail.com";

    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [showPassword, setShowPassword] = useState({
        old_password: false,
        new_password: false,
        confirm_password: false
    });

    const [formData, setFormData] = useState({
        old_password: "",
        new_password: "",
        confirm_password: "",
        otp: ""
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        setErrors(prev => ({
            ...prev,
            [name]: ""
        }));
    };

    const togglePassword = (field) => {
        setShowPassword(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const handleApiError = (data, defaultTitle, defaultMessage) => {
        const detail = data?.detail;

        const title = typeof detail === "object"
            ? detail?.title
            : null;

        const message = typeof detail === "object"
            ? detail?.message
            : typeof detail === "string"
                ? detail
                : data?.message;

        SwalAlert({
            status: false,
            title: title || defaultTitle,
            message: message || defaultMessage,
            time: 3000
        });
    };

    const validatePassword = () => {
        const newErrors = {};

        if (!formData.old_password.trim()) {
            newErrors.old_password = "Vui lòng nhập mật khẩu hiện tại.";
        }

        if (!formData.new_password) {
            newErrors.new_password = "Vui lòng nhập mật khẩu mới.";
        } else if (formData.new_password.length < 8) {
            newErrors.new_password = "Mật khẩu phải có ít nhất 8 ký tự.";
        } else if (formData.new_password === formData.old_password) {
            newErrors.new_password = "Mật khẩu mới phải khác mật khẩu hiện tại.";
        }

        if (!formData.confirm_password) {
            newErrors.confirm_password = "Vui lòng xác nhận mật khẩu mới.";
        } else if (formData.confirm_password !== formData.new_password) {
            newErrors.confirm_password = "Mật khẩu xác nhận không khớp.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateOtp = () => {
        const newErrors = {};

        if (!formData.otp.trim()) {
            newErrors.otp = "Vui lòng nhập mã OTP.";
        } else if (!/^\d{6}$/.test(formData.otp)) {
            newErrors.otp = "Mã OTP phải gồm đúng 6 chữ số.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRequestOtp = async (e) => {
        e.preventDefault();

        if (!validatePassword()) return;

        setIsSubmitting(true);

        try {
            const response = await fetch(
                `${apiUrl}/auth/change-password/request-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        email: email
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                handleApiError(
                    data,
                    "Gửi mã OTP thất bại",
                    "Không thể gửi mã OTP. Vui lòng thử lại."
                );
                return;
            }

            SwalAlert({
                status: true,
                title: data.title || "Gửi mã OTP thành công",
                message: data.message || "Mã OTP đã được gửi đến email của bạn.",
                time: 3000
            });

            setStep(2);
            setErrors({});

        } catch (error) {
            SwalAlert({
                status: false,
                title: "Lỗi kết nối",
                message: "Không thể kết nối đến máy chủ. Vui lòng thử lại.",
                time: 3000
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();

        if (!validateOtp()) return;

        setIsSubmitting(true);

        try {
            const response = await fetch(
                `${apiUrl}/auth/change-password/verify-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        otp: formData.otp,
                        old_password: formData.old_password,
                        new_password: formData.new_password,
                        email: email
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                handleApiError(
                    data,
                    "Đổi mật khẩu thất bại",
                    "Không thể xác thực OTP. Vui lòng thử lại."
                );
                return;
            }

            SwalAlert({
                status: true,
                title: data.title || "Đổi mật khẩu thành công",
                message: data.message || "Mật khẩu của bạn đã được cập nhật.",
                time: 3000
            });

            setTimeout(() => {
                navigate("/university/dashboard");
            }, 1500);

        } catch (error) {
            SwalAlert({
                status: false,
                title: "Lỗi kết nối",
                message: "Không thể kết nối đến máy chủ. Vui lòng thử lại.",
                time: 3000
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderPasswordField = (field, label, placeholder) => (
        <div className="change-password-field">
            <label htmlFor={field}>{label}</label>

            <div className="change-password-input-wrapper">
                <input
                    id={field}
                    type={showPassword[field] ? "text" : "password"}
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    autoComplete="new-password"
                />

                <button
                    type="button"
                    className="change-password-toggle"
                    onClick={() => togglePassword(field)}
                    tabIndex={-1}
                >
                    {showPassword[field]
                        ? <EyeOff size={18} />
                        : <Eye size={18} />
                    }
                </button>
            </div>

            {errors[field] && (
                <small className="change-password-error">
                    {errors[field]}
                </small>
            )}
        </div>
    );

    return (
        <div className="change-password">
            <div className="change-password-container">
                <div className="change-password-header">
                    <button
                        type="button"
                        className="change-password-back"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft size={18} />
                        Quay lại
                    </button>

                    <div className="change-password-heading">
                        <div className="change-password-icon">
                            <LockKeyhole size={25} />
                        </div>

                        <div>
                            <h1 className="change-password-title">
                                Đổi mật khẩu
                            </h1>

                            <p className="change-password-description">
                                Bảo vệ tài khoản của bạn bằng mật khẩu mới.
                            </p>
                        </div>
                    </div>

                    <div className="change-password-progress">
                        <div className={`change-password-progress-item ${step === 1 ? "active" : "completed"}`}>
                            <span className="change-password-progress-number">
                                {step === 1 ? "1" : "✓"}
                            </span>

                            <span>Đổi mật khẩu</span>
                        </div>

                        <div className={`change-password-progress-line ${step === 2 ? "completed" : ""}`} />

                        <div className={`change-password-progress-item ${step === 2 ? "active" : ""}`}>
                            <span className="change-password-progress-number">
                                2
                            </span>

                            <span>Xác thực OTP</span>
                        </div>
                    </div>
                </div>

                <div className="change-password-card">
                    {step === 1 ? (
                        <>
                            <div className="change-password-card-header">
                                <div className="change-password-card-icon">
                                    <KeyRound size={21} />
                                </div>

                                <div>
                                    <h2 className="change-password-card-title">
                                        Thiết lập mật khẩu mới
                                    </h2>

                                    <p className="change-password-card-description">
                                        Nhập mật khẩu hiện tại và mật khẩu bạn muốn thay đổi.
                                    </p>
                                </div>
                            </div>

                            <form
                                className="change-password-form"
                                onSubmit={handleRequestOtp}
                            >
                                {renderPasswordField(
                                    "old_password",
                                    "Mật khẩu hiện tại",
                                    "Nhập mật khẩu hiện tại"
                                )}

                                {renderPasswordField(
                                    "new_password",
                                    "Mật khẩu mới",
                                    "Nhập mật khẩu mới"
                                )}

                                {renderPasswordField(
                                    "confirm_password",
                                    "Xác nhận mật khẩu mới",
                                    "Nhập lại mật khẩu mới"
                                )}

                                <div className="change-password-hint">
                                    <ShieldCheck size={16} />
                                    Mật khẩu mới cần có ít nhất 8 ký tự.
                                </div>

                                <button
                                    type="submit"
                                    className="change-password-button"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? "Đang xử lý..." : "Tiếp tục"}

                                    {!isSubmitting && (
                                        <ArrowLeft
                                            className="change-password-button-arrow"
                                            size={17}
                                        />
                                    )}
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            <div className="change-password-card-header">
                                <div className="change-password-card-icon">
                                    <ShieldCheck size={21} />
                                </div>

                                <div>
                                    <h2 className="change-password-card-title">
                                        Xác thực mã OTP
                                    </h2>

                                    <p className="change-password-card-description">
                                        Nhập mã OTP gồm 6 chữ số đã được gửi đến email của bạn.
                                    </p>
                                </div>
                            </div>

                            <form
                                className="change-password-form"
                                onSubmit={handleVerifyOtp}
                            >
                                <div className="change-password-field">
                                    <label htmlFor="otp">Mã xác thực OTP</label>

                                    <input
                                        id="otp"
                                        className="change-password-otp-input"
                                        type="text"
                                        name="otp"
                                        value={formData.otp}
                                        onChange={(e) => {
                                            const value = e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 6);

                                            setFormData(prev => ({
                                                ...prev,
                                                otp: value
                                            }));

                                            setErrors(prev => ({
                                                ...prev,
                                                otp: ""
                                            }));
                                        }}
                                        placeholder="Nhập mã OTP"
                                        inputMode="numeric"
                                        maxLength={6}
                                        autoComplete="one-time-code"
                                    />

                                    {errors.otp && (
                                        <small className="change-password-error">
                                            {errors.otp}
                                        </small>
                                    )}
                                </div>

                                <div className="change-password-hint">
                                    <ShieldCheck size={16} />
                                    Không chia sẻ mã OTP với bất kỳ ai.
                                </div>

                                <button
                                    type="submit"
                                    className="change-password-button"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting
                                        ? "Đang xác thực..."
                                        : "Xác nhận đổi mật khẩu"
                                    }
                                </button>

                                <button
                                    type="button"
                                    className="change-password-secondary-button"
                                    onClick={() => {
                                        setStep(1);
                                        setErrors({});

                                        setFormData(prev => ({
                                            ...prev,
                                            otp: ""
                                        }));
                                    }}
                                >
                                    <ArrowLeft size={16} />
                                    Quay lại
                                </button>
                            </form>
                        </>
                    )}
                </div>

                <div className="change-password-footer">
                    <ShieldCheck size={15} />
                    Thông tin tài khoản của bạn luôn được bảo mật.
                </div>
            </div>
        </div>
    );
}
