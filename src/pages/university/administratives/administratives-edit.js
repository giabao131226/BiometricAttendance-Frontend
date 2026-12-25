import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Save } from "lucide-react";
import "../../../styles/university/create.css";
import SwalAlert from "../../../components/SwalAlert/swal-alert";

const API_BASE_URL = (
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export default function AdministrativeEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [faculties, setFaculties] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    class_id: "",
    administrative_code: "",
    administrative_name: "",
    faculty_id: "",
    lecturer_id: "",
    degree_level: "Đại học",
    duration: 4,
    description: "",
    status: "active",
  });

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

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);

    fetch(`${API_BASE_URL}/administratives/${id}`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : data.detail?.message ||
                  "Không thể tải thông tin lớp hành chính.",
          );
        }
        return data;
      })
      .then((payload) => {
        const detail = payload?.detail ?? payload ?? {};
        setFormData({
          class_id: detail.class_id ?? detail.id ?? id ?? "",
          administrative_code:
            detail.class_code ?? detail.administrative_code ?? "",
          administrative_name:
            detail.class_name ?? detail.administrative_name ?? "",
          faculty_id: detail.major_id ?? detail.faculty_id ?? "",
          lecturer_id: detail.lecturer_id ?? "",
          degree_level: detail.degree_level ?? "Đại học",
          duration: detail.duration ?? 4,
          description: detail.description ?? "",
          status: detail.status ?? "active",
        });
      })
      .catch((ex) => {
        SwalAlert({
          status: "error",
          title: "Có lỗi xảy ra",
          message: ex.message,
          time: 3000,
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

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
          ...(String(formData.class_id || "").trim()
            ? { class_id: String(formData.class_id).trim() }
            : {}),
          class_code: formData.administrative_code.trim(),
          class_name: formData.administrative_name.trim(),
          description: (formData.description || "").trim(),
          lecturer_id: String(formData.lecturer_id || "").trim()
            ? String(formData.lecturer_id).trim()
            : null,
          major_id: String(formData.faculty_id).trim(),
          status: formData.status,
        };

        const response = await fetch(`${API_BASE_URL}/administratives/${id}`, {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw {
            title: data.detail?.title || "Cập nhật thất bại!",
            message:
              typeof data.detail === "string"
                ? data.detail
                : data.detail?.message ||
                  "Không thể cập nhật lớp hành chính. Vui lòng thử lại.",
          };
        }

        SwalAlert({
          status: "success",
          title: data.title || "Cập nhật lớp hành chính thành công!",
          message: data.message || "Thông tin lớp hành chính đã được cập nhật.",
          time: 3000,
        });
        navigate("/university/administratives");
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
    [id, formData, isSubmitting, navigate],
  );

  if (isLoading) {
    return (
      <div className="administrative-create">
        <p>Đang tải dữ liệu lớp hành chính...</p>
      </div>
    );
  }

  return (
    <div className="administrative-create">
      <div className="administrative-create-header">
        <div>
          <div className="administrative-create-breadcrumb">
            <span onClick={() => navigate("/university/administratives")}>
              Quản lý lớp hành chính
            </span>
            <span>/</span>
            <span>Chỉnh sửa lớp hành chính</span>
          </div>
          <h2>Chỉnh sửa lớp hành chính</h2>
          <p>Cập nhật thông tin chi tiết của lớp hành chính đào tạo.</p>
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
                Chỉnh sửa mã lớp hành chính, tên lớp hành chính, ngành/khoa và
                giảng viên cố vấn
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
                  value={formData.class_id}
                  onChange={handleChange}
                  disabled
                />
              </div>

              <div className="administrative-create-field">
                <label htmlFor="administrative_code">
                  Mã lớp hành chính <span>*</span>
                </label>
                <input
                  id="administrative_code"
                  name="administrative_code"
                  type="text"
                  maxLength={20}
                  value={formData.administrative_code}
                  onChange={handleChange}
                  className={errors.administrative_code ? "is-invalid" : ""}
                />
                {errors.administrative_code && (
                  <small className="text-danger">
                    {errors.administrative_code}
                  </small>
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
                  maxLength={150}
                  value={formData.administrative_name}
                  onChange={handleChange}
                  className={errors.administrative_name ? "is-invalid" : ""}
                />
                {errors.administrative_name && (
                  <small className="text-danger">
                    {errors.administrative_name}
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
                    value={formData.faculty_id}
                    onChange={handleChange}
                    className={errors.faculty_id ? "is-invalid" : ""}
                  />
                )}
                {errors.faculty_id && (
                  <small className="text-danger">{errors.faculty_id}</small>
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
                >
                  <option value="Đại học">Đại học</option>
                  <option value="Cao đẳng">Cao đẳng</option>
                  <option value="Thạc sĩ">Thạc sĩ</option>
                  <option value="Tiến sĩ">Tiến sĩ</option>
                </select>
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
                {errors.duration && (
                  <small className="text-danger">{errors.duration}</small>
                )}
              </div>
            </div>

            <div className="administrative-create-field">
              <label htmlFor="description">Mô tả</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
              />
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
            {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </div>
  );
}
