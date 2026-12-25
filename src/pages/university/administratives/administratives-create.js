import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, Save } from "lucide-react";
import "../../../styles/university/create.css";
import SwalAlert from "../../../components/SwalAlert/swal-alert";

const API_BASE_URL = (
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const initialForm = {
  class_id: "",
  administrative_code: "",
  administrative_name: "",
  faculty_id: "",
  lecturer_id: "",
  degree_level: "Đại học",
  duration: 4,
  description: "",
  status: "active",
};

export default function AdministrativeCreate() {
  const navigate = useNavigate();

  const [faculties, setFaculties] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    fetch(`${API_BASE_URL}/faculties/?limit=100`, {
      method: "GET",
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.items)
            ? data.items
            : Array.isArray(data.faculties)
              ? data.faculties
              : Array.isArray(data.data)
                ? data.data
                : [];
        setFaculties(list);
      })
      .catch(() => {});
  }, []);

  const validate = () => {
    const newErrors = {};

    const classCode = formData.administrative_code.trim();
    const className = formData.administrative_name.trim();
    const durationNum = Number(formData.duration);

    if (!classCode) {
      newErrors.administrative_code = "Vui lòng nhập mã lớp hành chính!";
    } else if (classCode.length > 20) {
      newErrors.administrative_code =
        "Mã lớp hành chính không được vượt quá 20 ký tự!";
    } else if (/\s/.test(classCode)) {
      newErrors.administrative_code =
        "Mã lớp hành chính không được chứa khoảng trắng!";
    }

    if (!className) {
      newErrors.administrative_name = "Vui lòng nhập tên lớp hành chính!";
    } else if (className.length > 150) {
      newErrors.administrative_name =
        "Tên lớp hành chính không được vượt quá 150 ký tự!";
    }

    if (!String(formData.faculty_id || "").trim()) {
      newErrors.faculty_id = "Vui lòng chọn hoặc nhập ngành/khoa quản lý!";
    }

    if (!formData.degree_level.trim()) {
      newErrors.degree_level = "Vui lòng chọn hoặc nhập trình độ đào tạo!";
    }

    if (!Number.isInteger(durationNum) || durationNum <= 0) {
      newErrors.duration = "Thời gian đào tạo phải là số nguyên dương (năm)!";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? "active" : "inactive") : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      if (!validate()) {
        SwalAlert({
          status: "warning",
          title: "Dữ liệu không hợp lệ!",
          message: "Vui lòng kiểm tra lại các thông tin đã nhập.",
          time: 3000,
        });
        return;
      }

      if (isSubmitting) return;

      try {
        setIsSubmitting(true);

        const payload = {
          ...(formData.class_id.trim()
            ? { class_id: formData.class_id.trim() }
            : {}),
          class_code: formData.administrative_code.trim(),
          class_name: formData.administrative_name.trim(),
          description: formData.description.trim(),
          lecturer_id: formData.lecturer_id.trim()
            ? formData.lecturer_id.trim()
            : null,
          major_id: String(formData.faculty_id).trim(),
          status: formData.status,
        };

        const response = await fetch(`${API_BASE_URL}/administratives/`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw {
            title: data.detail?.title || "Tạo lớp hành chính thất bại!",
            message:
              typeof data.detail === "string"
                ? data.detail
                : data.detail?.message ||
                  "Không thể tạo lớp hành chính. Vui lòng thử lại.",
          };
        }

        if (data.success !== false) {
          SwalAlert({
            status: "success",
            title: data.title || "Tạo lớp hành chính thành công!",
            message:
              data.message || "Lớp hành chính mới đã được thêm vào hệ thống.",
            time: 3000,
          });
          setFormData(initialForm);
          setErrors({});
          navigate("/university/administratives");
        } else {
          SwalAlert({
            status: "error",
            title: data.title || "Tạo lớp hành chính thất bại!",
            message:
              data.message || "Không thể tạo lớp hành chính. Vui lòng thử lại.",
            time: 3000,
          });
        }
      } catch (ex) {
        SwalAlert({
          status: "error",
          title: ex.title || "Có lỗi xảy ra!",
          message:
            ex.message || "Không thể kết nối đến máy chủ. Vui lòng thử lại.",
          time: 3000,
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, isSubmitting, navigate],
  );

  return (
    <div className="administrative-create">
      <div className="administrative-create-header">
        <div>
          <div className="administrative-create-breadcrumb">
            <span onClick={() => navigate("/university/administratives")}>
              Quản lý lớp hành chính
            </span>
            <span>/</span>
            <span>Thêm lớp hành chính</span>
          </div>
          <h2>Thêm lớp hành chính mới</h2>
          <p>Nhập thông tin để tạo một lớp hành chính mới trong hệ thống.</p>
        </div>

        <button
          type="button"
          className="administrative-create-back"
          onClick={() => navigate("/university/administratives")}
        >
          <ArrowLeft size={17} />
          Quay lại
        </button>
      </div>

      <form className="administrative-create-form" onSubmit={handleSubmit}>
        <div className="administrative-create-card">
          <div className="administrative-create-card-header">
            <div className="administrative-create-icon">
              <Building2 size={21} />
            </div>
            <div>
              <h3>Thông tin lớp hành chính</h3>
              <p>
                Các thông tin cơ bản, khoa/ngành quản lý và thời gian đào tạo
              </p>
            </div>
          </div>

          <div className="administrative-create-card-body">
            <div className="administrative-create-row">
              <div className="administrative-create-field">
                <label htmlFor="class_id">Mã định danh lớp (class_id)</label>
                <input
                  id="class_id"
                  name="class_id"
                  type="text"
                  placeholder="Để trống nếu hệ thống tự sinh"
                  value={formData.class_id}
                  onChange={handleChange}
                />
                <small>Tùy chọn nếu backend tự tạo khóa chính.</small>
              </div>

              <div className="administrative-create-field">
                <label htmlFor="administrative_code">
                  Mã lớp hành chính <span>*</span>
                </label>
                <input
                  id="administrative_code"
                  name="administrative_code"
                  type="text"
                  placeholder="Ví dụ: 7480201"
                  maxLength={20}
                  value={formData.administrative_code}
                  onChange={handleChange}
                  className={errors.administrative_code ? "is-invalid" : ""}
                />
                {errors.administrative_code ? (
                  <small className="text-danger">
                    {errors.administrative_code}
                  </small>
                ) : (
                  <small>Mã lớp hành chính không được vượt quá 20 ký tự.</small>
                )}
              </div>

              <div className="administrative-create-field">
                <label htmlFor="administrative_name">
                  Tên lớp hành chính <span>*</span>
                </label>
                <input
                  id="administrative_name"
                  name="administrative_name"
                  type="text"
                  placeholder="Ví dụ: Công nghệ thông tin"
                  maxLength={150}
                  value={formData.administrative_name}
                  onChange={handleChange}
                  className={errors.administrative_name ? "is-invalid" : ""}
                />
                {errors.administrative_name ? (
                  <small className="text-danger">
                    {errors.administrative_name}
                  </small>
                ) : (
                  <small>
                    Tên lớp hành chính không được vượt quá 150 ký tự.
                  </small>
                )}
              </div>
            </div>

            <div className="administrative-create-row">
              <div className="administrative-create-field">
                <label htmlFor="faculty_id">
                  Ngành / Khoa quản lý <span>*</span>
                </label>
                {faculties.length > 0 ? (
                  <select
                    id="faculty_id"
                    name="faculty_id"
                    value={formData.faculty_id}
                    onChange={handleChange}
                    className={errors.faculty_id ? "is-invalid" : ""}
                  >
                    <option value="">-- Chọn khoa/ngành --</option>
                    {faculties.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.faculty_name || f.major_name || f.id}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="faculty_id"
                    name="faculty_id"
                    type="text"
                    placeholder="Nhập major_id (ví dụ: MAJ01 hoặc 1)"
                    value={formData.faculty_id}
                    onChange={handleChange}
                    className={errors.faculty_id ? "is-invalid" : ""}
                  />
                )}
                {errors.faculty_id ? (
                  <small className="text-danger">{errors.faculty_id}</small>
                ) : (
                  <small>
                    Khóa ngoại major_id liên kết tới lớp hành chính.
                  </small>
                )}
              </div>

              <div className="administrative-create-field">
                <label htmlFor="lecturer_id">Giảng viên cố vấn</label>
                <input
                  id="lecturer_id"
                  name="lecturer_id"
                  type="text"
                  placeholder="Để trống nếu chưa phân công"
                  value={formData.lecturer_id}
                  onChange={handleChange}
                />
                <small>Khóa ngoại lecturer_id (tùy chọn).</small>
              </div>

              <div className="administrative-create-field">
                <label htmlFor="degree_level">
                  Trình độ đào tạo <span>*</span>
                </label>
                <select
                  id="degree_level"
                  name="degree_level"
                  value={formData.degree_level}
                  onChange={handleChange}
                  className={errors.degree_level ? "is-invalid" : ""}
                >
                  <option value="Đại học">Đại học</option>
                  <option value="Cao đẳng">Cao đẳng</option>
                  <option value="Thạc sĩ">Thạc sĩ</option>
                  <option value="Tiến sĩ">Tiến sĩ</option>
                </select>
                {errors.degree_level ? (
                  <small className="text-danger">{errors.degree_level}</small>
                ) : (
                  <small>Hiển thị UI, không gửi lên payload API.</small>
                )}
              </div>

              <div className="administrative-create-field">
                <label htmlFor="duration">
                  Thời gian đào tạo (năm) <span>*</span>
                </label>
                <input
                  id="duration"
                  name="duration"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.duration}
                  onChange={handleChange}
                  className={errors.duration ? "is-invalid" : ""}
                />
                {errors.duration ? (
                  <small className="text-danger">{errors.duration}</small>
                ) : (
                  <small>Hiển thị UI, không gửi lên payload API.</small>
                )}
              </div>
            </div>

            <div className="administrative-create-field">
              <label htmlFor="description">Mô tả</label>
              <textarea
                id="description"
                name="description"
                placeholder="Nhập mô tả về lớp hành chính..."
                rows={4}
                value={formData.description}
                onChange={handleChange}
              />
              <small>
                Thông tin giới thiệu về chức năng và lĩnh vực đào tạo của lớp
                hành chính.
              </small>
            </div>

            <div className="administrative-create-status">
              <div>
                <strong>Trạng thái hoạt động</strong>
                <p>Cho phép lớp hành chính được sử dụng trong hệ thống.</p>
              </div>

              <label className="administrative-create-switch">
                <input
                  type="checkbox"
                  name="status"
                  checked={formData.status === "active"}
                  onChange={handleChange}
                />
                <span className="administrative-create-slider"></span>
              </label>
            </div>

            <div className="administrative-create-status-label">
              <span className={formData.status}>
                {formData.status === "active"
                  ? "Đang hoạt động"
                  : "Ngừng hoạt động"}
              </span>
            </div>
          </div>
        </div>

        <div className="administrative-create-actions">
          <button
            type="button"
            className="administrative-create-cancel"
            onClick={() => navigate("/university/administratives")}
          >
            Hủy bỏ
          </button>

          <button
            type="submit"
            className="administrative-create-submit"
            disabled={isSubmitting}
          >
            <Save size={17} />
            {isSubmitting ? "Đang tạo..." : "Tạo lớp hành chính"}
          </button>
        </div>
      </form>
    </div>
  );
}
