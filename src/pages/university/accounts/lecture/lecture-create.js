
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  GraduationCap,
  Save,
  UserRound,
  LockKeyhole
} from "lucide-react";
import "../../../../styles/lecture/lecture-create.css";
import SwalAlert from "../../../../components/SwalAlert/swal-alert";

const LectureCreate = () => {
  const navigate = useNavigate();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departments, setDepartments] = useState([]);

  const [formData, setFormData] = useState({
    lecture_code: "",
    name: "",
    phone: "",
    email: "",
    department_id: "",
    date_of_birth: "",
    gender: "",
    degree: "",
    password: "",
    confirm_password: ""
  });

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await fetch(`${apiUrl}/university/department`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Không thể tải danh sách bộ môn");
      }

      setDepartments(data.departments || []);
    } catch (error) {
      SwalAlert({
        status: false,
        title: "Tải Danh Sách Thất Bại",
        message: error.message,
        time: 2000
      });
    }
  }, [apiUrl]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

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

  const validateForm = () => {
    const newErrors = {};

    if (!formData.lecture_code.trim()) {
      newErrors.lecture_code = "Vui lòng nhập mã giảng viên";
    } else if (formData.lecture_code.length > 255) {
      newErrors.lecture_code = "Mã giảng viên không được vượt quá 255 ký tự";
    } else if (/\s/.test(formData.lecture_code)) {
      newErrors.lecture_code = "Mã giảng viên không được chứa khoảng trắng";
    }

    if (!formData.name.trim()) {
      newErrors.name = "Vui lòng nhập họ và tên";
    } else if (formData.name.length > 255) {
      newErrors.name = "Họ và tên không được vượt quá 255 ký tự";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
    } else if (!/^\d{10,11}$/.test(formData.phone.trim())) {
      newErrors.phone = "Số điện thoại phải có 10 hoặc 11 chữ số";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Email không hợp lệ";
    } else if (formData.email.length > 255) {
      newErrors.email = "Email không được vượt quá 255 ký tự";
    }

    if (!formData.department_id) {
      newErrors.department_id = "Vui lòng chọn bộ môn";
    }

    if (!formData.gender) {
      newErrors.gender = "Vui lòng chọn giới tính";
    }

    if (!formData.degree.trim()) {
      newErrors.degree = "Vui lòng nhập học vị";
    } else if (formData.degree.length > 255) {
      newErrors.degree = "Học vị không được vượt quá 255 ký tự";
    }

    if (formData.date_of_birth) {
      const birthDate = new Date(formData.date_of_birth);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (birthDate >= today) {
        newErrors.date_of_birth = "Ngày sinh phải nhỏ hơn ngày hiện tại";
      }
    }

    if (!formData.password) {
      newErrors.password = "Vui lòng nhập mật khẩu";
    } else if (formData.password.length < 8) {
      newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
    }

    if (!formData.confirm_password) {
      newErrors.confirm_password = "Vui lòng xác nhận mật khẩu";
    } else if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = "Mật khẩu xác nhận không khớp";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        lecture_code: formData.lecture_code.trim(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        department_id: Number(formData.department_id),
        date_of_birth: formData.date_of_birth || null,
        gender: formData.gender,
        degree: formData.degree.trim(),
        password: formData.password
      };

      const response = await fetch(`${apiUrl}/university/account/lecture/create`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail?.message ||
          data.detail ||
          data.message ||
          "Không thể tạo giảng viên"
        );
      }

      SwalAlert({
        status: true,
        title: "Tạo Giảng Viên Thành Công",
        message: "Thông tin giảng viên đã được tạo",
        time: 2000
      });

      setTimeout(() => {
        navigate("/university/account/lectures");
      }, 2000);

    } catch (error) {
      SwalAlert({
        status: false,
        title: "Tạo Giảng Viên Thất Bại",
        message: error.message,
        time: 2000
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="lecture-create">
      <div className="lecture-create-header">
        <div className="lecture-create-breadcrumb">
          <span onClick={() => navigate("/university/lectures")}>
            Quản lý giảng viên
          </span>
          <span>/</span>
          <span className="active">Thêm giảng viên</span>
        </div>

        <button
          type="button"
          className="lecture-create-back"
          onClick={() => navigate("/university/lectures")}
        >
          <ArrowLeft size={18} />
          Quay lại
        </button>
      </div>

      <form className="lecture-create-form" onSubmit={handleSubmit}>
        <div className="lecture-create-card">
          <div className="lecture-create-card-header">
            <div className="lecture-create-icon">
              <GraduationCap size={22} />
            </div>
            <div>
              <h3>Thông tin giảng viên</h3>
              <p>Nhập thông tin cá nhân và công tác của giảng viên</p>
            </div>
          </div>

          <div className="lecture-create-card-body">
            <div className="lecture-create-row">
              <div className="lecture-create-field">
                <label>Mã giảng viên <span>*</span></label>
                <input
                  type="text"
                  name="lecture_code"
                  value={formData.lecture_code}
                  onChange={handleChange}
                  placeholder="Nhập mã giảng viên"
                  maxLength={255}
                />
                {errors.lecture_code && <small>{errors.lecture_code}</small>}
              </div>

              <div className="lecture-create-field">
                <label>Họ và tên <span>*</span></label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nhập họ và tên"
                  maxLength={255}
                />
                {errors.name && <small>{errors.name}</small>}
              </div>
            </div>

            <div className="lecture-create-row">
              <div className="lecture-create-field">
                <label>Số điện thoại <span>*</span></label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Nhập số điện thoại"
                  maxLength={11}
                />
                {errors.phone && <small>{errors.phone}</small>}
              </div>

              <div className="lecture-create-field">
                <label>Email <span>*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Nhập địa chỉ email"
                  maxLength={255}
                />
                {errors.email && <small>{errors.email}</small>}
              </div>
            </div>

            <div className="lecture-create-row">
              <div className="lecture-create-field">
                <label>Bộ môn <span>*</span></label>
                <select
                  name="department_id"
                  value={formData.department_id}
                  onChange={handleChange}
                >
                  <option value="">-- Chọn bộ môn --</option>
                  {departments.map(department => (
                    <option key={department.id} value={department.id}>
                      {department.department_name}
                    </option>
                  ))}
                </select>
                {errors.department_id && <small>{errors.department_id}</small>}
              </div>

              <div className="lecture-create-field">
                <label>Học vị <span>*</span></label>
                <input
                  type="text"
                  name="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  placeholder="Ví dụ: Thạc sĩ, Tiến sĩ"
                  maxLength={255}
                />
                {errors.degree && <small>{errors.degree}</small>}
              </div>
            </div>

            <div className="lecture-create-row">
              <div className="lecture-create-field">
                <label>Ngày sinh</label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                />
                {errors.date_of_birth && <small>{errors.date_of_birth}</small>}
              </div>

              <div className="lecture-create-field">
                <label>Giới tính <span>*</span></label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">-- Chọn giới tính --</option>
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
                {errors.gender && <small>{errors.gender}</small>}
              </div>
            </div>
          </div>
        </div>

        <div className="lecture-create-card">
          <div className="lecture-create-card-header">
            <div className="lecture-create-icon">
              <UserRound size={22} />
            </div>
            <div>
              <h3>Thông tin tài khoản</h3>
              <p>Tạo thông tin đăng nhập cho giảng viên</p>
            </div>
          </div>

          <div className="lecture-create-card-body">
            <div className="lecture-create-account-note">
              <LockKeyhole size={18} />
              <span>
                Tài khoản sẽ được tự động phân quyền giảng viên sau khi tạo.
              </span>
            </div>

            <div className="lecture-create-row">
              <div className="lecture-create-field">
                <label>Mật khẩu <span>*</span></label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Nhập mật khẩu"
                  autoComplete="new-password"
                />
                {errors.password && <small>{errors.password}</small>}
              </div>

              <div className="lecture-create-field">
                <label>Xác nhận mật khẩu <span>*</span></label>
                <input
                  type="password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  placeholder="Nhập lại mật khẩu"
                  autoComplete="new-password"
                />
                {errors.confirm_password && <small>{errors.confirm_password}</small>}
              </div>
            </div>
          </div>
        </div>

        <div className="lecture-create-actions">
          <button
            type="button"
            className="lecture-create-cancel"
            onClick={() => navigate("/university/lectures")}
            disabled={isSubmitting}
          >
            Hủy
          </button>

          <button
            type="submit"
            className="lecture-create-submit"
            disabled={isSubmitting}
          >
            <Save size={18} />
            {isSubmitting ? "Đang tạo..." : "Tạo giảng viên"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LectureCreate;
