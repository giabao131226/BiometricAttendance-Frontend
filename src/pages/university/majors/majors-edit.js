import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Save } from "lucide-react";
import "../../../styles/major/major-create.css";
import SwalAlert from "../../../components/SwalAlert/swal-alert";

const API_BASE_URL = (
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

function MajorEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [faculties, setFaculties] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    major_code: "",
    major_name: "",
    faculty_id: "",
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

    fetch(`${API_BASE_URL}/majors/${id}`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : data.detail?.message || "Không thể tải thông tin ngành.",
          );
        }
        return data;
      })
      .then((payload) => {
        const detail = payload?.detail ?? payload ?? {};
        setFormData({
          major_code: detail.major_code ?? "",
          major_name: detail.major_name ?? "",
          faculty_id: detail.faculty_id ?? "",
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
    const majorCode = formData.major_code.trim();
    const majorName = formData.major_name.trim();
    const durationNum = Number(formData.duration);

    if (!majorCode) {
      newErrors.major_code = "Vui lòng nhập mã ngành!";
    } else if (majorCode.length > 20) {
      newErrors.major_code = "Mã ngành không được vượt quá 20 ký tự!";
    } else if (/\s/.test(majorCode)) {
      newErrors.major_code = "Mã ngành không được chứa khoảng trắng!";
    }

    if (!majorName) {
      newErrors.major_name = "Vui lòng nhập tên ngành!";
    } else if (majorName.length > 150) {
      newErrors.major_name = "Tên ngành không được vượt quá 150 ký tự!";
    }

    if (!formData.faculty_id || Number(formData.faculty_id) <= 0) {
      newErrors.faculty_id = "Vui lòng chọn hoặc nhập khoa quản lý!";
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

        const response = await fetch(`${API_BASE_URL}/majors/${id}`, {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            major_code: formData.major_code.trim(),
            major_name: formData.major_name.trim(),
            faculty_id: Number(formData.faculty_id),
            degree_level: formData.degree_level.trim(),
            duration: Number(formData.duration),
            description: formData.description.trim(),
            status: formData.status,
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw {
            title: data.detail?.title || "Cập nhật thất bại!",
            message:
              typeof data.detail === "string"
                ? data.detail
                : data.detail?.message ||
                  "Không thể cập nhật ngành. Vui lòng thử lại.",
          };
        }

        SwalAlert({
          status: "success",
          title: data.title || "Cập nhật ngành thành công!",
          message: data.message || "Thông tin ngành đã được cập nhật.",
          time: 3000,
        });
        navigate("/university/majors");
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
      <div className="major-create">
        <p>Đang tải dữ liệu ngành...</p>
      </div>
    );
  }

  return (
    <div className="major-create">
      <div className="major-create-header">
        <div>
          <div className="major-create-breadcrumb">
            <span onClick={() => navigate("/university/majors")}>
              Quản lý ngành
            </span>
            <span>/</span>
            <span>Chỉnh sửa ngành</span>
          </div>
          <h2>Chỉnh sửa ngành</h2>
          <p>Cập nhật thông tin chi tiết của ngành đào tạo.</p>
        </div>

        <button
          type="button"
          className="major-create-back"
          onClick={() => navigate("/university/majors")}
        >
          <ArrowLeft size={17} />
          Quay lại
        </button>
      </div>

      <form className="major-create-form" onSubmit={handleSubmit}>
        <div className="major-create-card">
          <div className="major-create-card-header">
            <div className="major-create-icon">
              <Building2 size={21} />
            </div>
            <div>
              <h3>Thông tin ngành</h3>
              <p>Chỉnh sửa mã ngành, tên ngành, khoa và thời gian đào tạo</p>
            </div>
          </div>

          <div className="major-create-card-body">
            <div className="major-create-row">
              <div className="major-create-field">
                <label htmlFor="major_code">
                  Mã ngành <span>*</span>
                </label>
                <input
                  id="major_code"
                  name="major_code"
                  type="text"
                  maxLength={20}
                  value={formData.major_code}
                  onChange={handleChange}
                  className={errors.major_code ? "is-invalid" : ""}
                />
                {errors.major_code && (
                  <small className="text-danger">{errors.major_code}</small>
                )}
              </div>

              <div className="major-create-field">
                <label htmlFor="major_name">
                  Tên ngành <span>*</span>
                </label>
                <input
                  id="major_name"
                  name="major_name"
                  type="text"
                  maxLength={150}
                  value={formData.major_name}
                  onChange={handleChange}
                  className={errors.major_name ? "is-invalid" : ""}
                />
                {errors.major_name && (
                  <small className="text-danger">{errors.major_name}</small>
                )}
              </div>
            </div>

            <div className="major-create-row">
              <div className="major-create-field">
                <label htmlFor="faculty_id">
                  Khoa quản lý <span>*</span>
                </label>
                {faculties.length > 0 ? (
                  <select
                    id="faculty_id"
                    name="faculty_id"
                    value={formData.faculty_id}
                    onChange={handleChange}
                    className={errors.faculty_id ? "is-invalid" : ""}
                  >
                    <option value="">-- Chọn khoa --</option>
                    {faculties.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.faculty_name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="faculty_id"
                    name="faculty_id"
                    type="number"
                    min="1"
                    value={formData.faculty_id}
                    onChange={handleChange}
                    className={errors.faculty_id ? "is-invalid" : ""}
                  />
                )}
                {errors.faculty_id && (
                  <small className="text-danger">{errors.faculty_id}</small>
                )}
              </div>

              <div className="major-create-field">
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

              <div className="major-create-field">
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

            <div className="major-create-field">
              <label htmlFor="description">Mô tả</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="major-create-status">
              <div>
                <strong>Trạng thái hoạt động</strong>
                <p>Cho phép ngành được sử dụng trong hệ thống.</p>
              </div>

              <label className="major-create-switch">
                <input
                  type="checkbox"
                  name="status"
                  checked={formData.status === "active"}
                  onChange={handleChange}
                />
                <span className="major-create-slider"></span>
              </label>
            </div>

            <div className="major-create-status-label">
              <span className={formData.status}>
                {formData.status === "active"
                  ? "Đang hoạt động"
                  : "Ngừng hoạt động"}
              </span>
            </div>
          </div>
        </div>

        <div className="major-create-actions">
          <button
            type="button"
            className="major-create-cancel"
            onClick={() => navigate("/university/majors")}
          >
            Hủy bỏ
          </button>

          <button
            type="submit"
            className="major-create-submit"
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

export default MajorEdit;
