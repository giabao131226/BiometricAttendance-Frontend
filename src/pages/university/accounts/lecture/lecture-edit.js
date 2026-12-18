
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  GraduationCap,
  Save
} from "lucide-react";
import "../../../../styles/lecture/lecture-create.css";
import SwalAlert from "../../../../components/SwalAlert/swal-alert";

const LectureEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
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
    status: "active"
  });

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await fetch(`${apiUrl}/university/department`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Không thể tải danh sách bộ môn"
        );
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

  const fetchLectureDetail = useCallback(async () => {
    try {
      const response = await fetch(
        `${apiUrl}/university/account/lecture/detail/${id}`,
        {
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.detail?.message ||
          data.detail ||
          data.message ||
          "Không thể tải thông tin giảng viên"
        );
      }

      const lecture = data.detail;

      setFormData({
        lecture_code: lecture.lecture_code || "",
        name: lecture.name || "",
        phone: lecture.phone || "",
        email: lecture.email || "",
        department_id: lecture.department_id
          ? String(lecture.department_id)
          : "",
        date_of_birth: lecture.date_of_birth
          ? lecture.date_of_birth.split("T")[0]
          : "",
        gender: lecture.gender || "",
        degree: lecture.degree || "",
        status: lecture.status || "active"
      });
    } catch (error) {
      SwalAlert({
        status: false,
        title: "Tải Thông Tin Thất Bại",
        message: error.message,
        time: 2000
      });

      setTimeout(() => {
        navigate("/university/account/lectures");
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl, id, navigate]);

  useEffect(() => {
    fetchDepartments();
    fetchLectureDetail();
  }, [fetchDepartments, fetchLectureDetail]);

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
    } else if (formData.lecture_code.trim().length > 255) {
      newErrors.lecture_code = "Mã giảng viên không được vượt quá 255 ký tự";
    } else if (/\s/.test(formData.lecture_code.trim())) {
      newErrors.lecture_code = "Mã giảng viên không được chứa khoảng trắng";
    }

    if (!formData.name.trim()) {
      newErrors.name = "Vui lòng nhập họ và tên";
    } else if (formData.name.trim().length > 255) {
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
    } else if (formData.email.trim().length > 255) {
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
    } else if (formData.degree.trim().length > 255) {
      newErrors.degree = "Học vị không được vượt quá 255 ký tự";
    }

    if (!formData.status) {
      newErrors.status = "Vui lòng chọn trạng thái hoạt động";
    } else if (!["active", "inactive"].includes(formData.status)) {
      newErrors.status = "Trạng thái không hợp lệ";
    }

    if (formData.date_of_birth) {
      const birthDate = new Date(formData.date_of_birth);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (birthDate >= today) {
        newErrors.date_of_birth = "Ngày sinh phải nhỏ hơn ngày hiện tại";
      }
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
        status: formData.status
      };

      const response = await fetch(
        `${apiUrl}/university/account/lecture/edit/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail?.message ||
          data.detail ||
          data.message ||
          "Không thể cập nhật thông tin giảng viên"
        );
      }

      SwalAlert({
        status: true,
        title: "Cập Nhật Thành Công",
        message: "Thông Tin Giảng Viên đã được cập nhật",
        time: 2000
      });

      setTimeout(() => {
        navigate("/university/account/lectures");
      }, 2000);

    } catch (error) {
      SwalAlert({
        status: false,
        title: "Cập Nhật Thất Bại",
        message: error.message,
        time: 2000
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="lecture-create">
        <p>Đang tải thông tin giảng viên...</p>
      </div>
    );
  }

  return (
    <div className="lecture-create">
      <div className="lecture-create-header">
        <div className="lecture-create-breadcrumb">
          <span onClick={() => navigate("/university/account/lectures")}>
            Quản lý giảng viên
          </span>
          <span>/</span>
          <span className="active">Chỉnh sửa giảng viên</span>
        </div>

        <button
          type="button"
          className="lecture-create-back"
          onClick={() => navigate("/university/account/lectures")}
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
              <p>Chỉnh sửa thông tin cá nhân và công tác của giảng viên</p>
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
                />
                {errors.name && <small>{errors.name}</small>}
              </div>
            </div>

            <div className="lecture-create-row">
              <div className="lecture-create-field">
                <label>Số điện thoại <span>*</span></label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Nhập số điện thoại"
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
                  placeholder="Nhập email"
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
                  <option value="">Chọn bộ môn</option>
                  {departments.map(department => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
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
                  placeholder="Nhập học vị"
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
                  <option value="">Chọn giới tính</option>
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
                {errors.gender && <small>{errors.gender}</small>}
              </div>
            </div>

            <div className="lecture-create-row">
              <div className="lecture-create-field">
                <label>Trạng thái hoạt động <span>*</span></label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="active">Đang hoạt động</option>
                  <option value="inactive">Ngừng hoạt động</option>
                </select>
                {errors.status && <small>{errors.status}</small>}
              </div>
            </div>
          </div>
        </div>

        <div className="lecture-create-actions">
          <button
            type="button"
            className="lecture-create-cancel"
            onClick={() => navigate("/university/account/lectures")}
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
            {isSubmitting ? "Đang cập nhật..." : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LectureEdit;
