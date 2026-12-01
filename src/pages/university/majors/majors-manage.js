import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Building2,
  CheckCircle,
  XCircle,
} from "lucide-react";
import "./majors-management.css";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import SwalAlert from "../../../components/SwalAlert/swal-alert";
import Pagination from "../../../components/Pagination/pagination";

const API_BASE_URL = (
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export default function MajorManagement() {
  const [majors, setMajors] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [facultyFilter, setFacultyFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [reload, setReload] = useState(false);
  const [overview, setOverview] = useState({
    total: 0,
    cntActive: 0,
    cntInActive: 0,
  });

  const apiUrl = API_BASE_URL;
  const navigate = useNavigate();

  // Lấy danh sách khoa để lọc
  useEffect(() => {
    fetch(`${apiUrl}/faculties/?limit=100`, {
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
  }, [apiUrl]);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Bạn có chắc chắn?",
      text: "Bạn có chắc chắn muốn xóa ngành này không? Thao tác này có thể ảnh hưởng đến các dữ liệu liên quan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xác nhận xóa",
      cancelButtonText: "Hủy bỏ",
      confirmButtonColor: "#f06548",
      cancelButtonColor: "#6c757d",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      fetch(`${apiUrl}/majors/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(
              typeof data.detail === "string"
                ? data.detail
                : data.detail?.message || "Không thể xóa ngành.",
            );
          }
          return {
            success: true,
            title: data.title || "Thành công",
            message: data.message || "Đã xóa ngành.",
          };
        })
        .then((data) => {
          if (data.success) {
            SwalAlert({
              status: "success",
              title: data.title,
              message: data.message,
              time: 3000,
            });
            setReload((prev) => !prev);
          }
        })
        .catch((ex) => {
          SwalAlert({
            status: "error",
            title: "Có lỗi xảy ra",
            message: ex.message,
            time: 3000,
          });
        });
    }
  };

  const onPageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({
      page: String(currentPage),
      status: statusFilter,
      faculty_id: facultyFilter,
    });
    if (search.trim()) {
      params.set("keyword", search.trim());
    }

    fetch(`${apiUrl}/majors/?${params.toString()}`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : data.detail?.message || "Không thể lấy dữ liệu ngành.",
          );
        }
        return data;
      })
      .then((payload) => {
        const rawList = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.majors)
            ? payload.majors
            : [];

        const normalized = rawList.map((m) => ({
          id: m.id,
          major_code: m.major_code ?? "",
          major_name: m.major_name ?? "",
          faculty_id: m.faculty_id,
          faculty_name: m.faculty_name ?? "",
          degree_level: m.degree_level ?? "Đại học",
          duration: m.duration ?? 4,
          description: m.description ?? "",
          status: m.status ?? "active",
        }));

        setMajors(normalized);

        if (!Array.isArray(payload)) {
          setTotalPage(Math.max(1, Number(payload?.totalPage) || 1));
          if (payload?.overview) {
            setOverview({
              total: payload.overview.total ?? 0,
              cntActive: payload.overview.cntActive ?? 0,
              cntInActive: payload.overview.cntInActive ?? 0,
            });
          }
        } else {
          setTotalPage(Math.max(1, Math.ceil(normalized.length / 10)));
          setOverview({
            total: normalized.length,
            cntActive: normalized.filter((m) => m.status === "active").length,
            cntInActive: normalized.filter((m) => m.status === "inactive")
              .length,
          });
        }
      })
      .catch((ex) => {
        setMajors([]);
        SwalAlert({
          status: "error",
          title: "Có lỗi xảy ra",
          message: ex.message,
          time: 3000,
        });
      });
  }, [apiUrl, reload, currentPage, statusFilter, facultyFilter, search]);

  return (
    <div className="major-management">
      <div className="major-page-header">
        <div>
          <h2>Quản lý ngành</h2>
          <p>Quản lý danh sách các ngành trực thuộc trường</p>
        </div>

        <Link to={"create"}>
          <button className="major-btn-primary">
            <Plus size={18} />
            Thêm ngành
          </button>
        </Link>
      </div>

      <div className="major-statistics">
        <div className="major-stat-card">
          <div className="major-stat-icon purple">
            <Building2 size={22} />
          </div>
          <div>
            <p>Tổng số ngành</p>
            <h3>{overview.total}</h3>
          </div>
        </div>

        <div className="major-stat-card">
          <div className="major-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Đang hoạt động</p>
            <h3>{overview.cntActive}</h3>
          </div>
        </div>

        <div className="major-stat-card">
          <div className="major-stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <p>Ngừng hoạt động</p>
            <h3>{overview.cntInActive}</h3>
          </div>
        </div>
      </div>

      <div className="major-content">
        <div className="major-toolbar">
          <div className="major-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm mã ngành, tên ngành, khoa..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={facultyFilter}
            onChange={(e) => {
              setFacultyFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Tất cả khoa</option>
            {faculties.map((f) => (
              <option key={f.id} value={f.id}>
                {f.faculty_name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng hoạt động</option>
          </select>
        </div>

        <div className="major-table-header">
          <h3>Danh sách ngành</h3>
          <span>{majors.length} ngành</span>
        </div>

        <div className="major-table-wrapper">
          <table className="major-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã ngành</th>
                <th>Tên ngành</th>
                <th>Khoa quản lý</th>
                <th>Trình độ</th>
                <th>Thời gian</th>
                <th>Mô tả</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {majors.map((major, index) => (
                <tr key={major.id}>
                  <td>{(currentPage - 1) * 10 + index + 1}</td>
                  <td>
                    <span className="major-code">{major.major_code}</span>
                  </td>
                  <td className="major-name">{major.major_name}</td>
                  <td>{major.faculty_name || `#${major.faculty_id}`}</td>
                  <td>{major.degree_level}</td>
                  <td>{major.duration} năm</td>
                  <td className="major-description">{major.description}</td>
                  <td>
                    <span className={`major-status ${major.status}`}>
                      {major.status === "active"
                        ? "Hoạt động"
                        : "Ngừng hoạt động"}
                    </span>
                  </td>
                  <td>
                    <div className="major-actions">
                      <button
                        className="major-action-edit"
                        title="Chỉnh sửa"
                        onClick={() => navigate(`edit/${major.id}`)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="major-action-delete"
                        title="Xóa"
                        onClick={() => handleDelete(major.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {majors.length === 0 && (
                <tr>
                  <td colSpan="9" className="major-empty">
                    Không tìm thấy ngành phù hợp
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPage={totalPage}
        onPageChange={onPageChange}
      />
    </div>
  );
}
