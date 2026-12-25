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
import "../management.css";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import SwalAlert from "../../../components/SwalAlert/swal-alert";
import Pagination from "../../../components/Pagination/pagination";

const API_BASE_URL = (
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export default function AdministrativeManagement() {
  const [administratives, setAdministratives] = useState([]);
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

  // Lấy danh sách khoa/ngành để lọc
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
  }, [apiUrl]);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Bạn có chắc chắn?",
      text: "Bạn có chắc chắn muốn xóa lớp hành chính này không? Thao tác này có thể ảnh hưởng đến các dữ liệu liên quan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xác nhận xóa",
      cancelButtonText: "Hủy bỏ",
      confirmButtonColor: "#f06548",
      cancelButtonColor: "#6c757d",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      fetch(`${apiUrl}/administratives/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(
              typeof data.detail === "string"
                ? data.detail
                : data.detail?.message || "Không thể xóa lớp hành chính.",
            );
          }
          return {
            success: true,
            title: data.title || "Thành công",
            message: data.message || "Đã xóa lớp hành chính.",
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
      major_id: facultyFilter,
      faculty_id: facultyFilter,
    });
    if (search.trim()) {
      params.set("keyword", search.trim());
    }

    fetch(`${apiUrl}/administratives/?${params.toString()}`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : data.detail?.message || "Không thể lấy dữ liệu lớp hành chính.",
          );
        }
        return data;
      })
      .then((payload) => {
        const rawList = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.administratives)
            ? payload.administratives
            : Array.isArray(payload?.administrative)
              ? payload.administrative
              : [];

        const normalized = rawList.map((m) => ({
          id: m.class_id ?? m.id,
          administrative_code: m.class_code ?? m.administrative_code ?? "",
          administrative_name: m.class_name ?? m.administrative_name ?? "",
          faculty_id: m.major_id ?? m.faculty_id ?? "",
          faculty_name: m.major_name ?? m.faculty_name ?? "",
          lecturer_id: m.lecturer_id ?? "",
          lecturer_name:
            m.lecturer_name ?? m.lecturer?.full_name ?? m.lecturer?.name ?? "",
          description: m.description ?? "",
          status: m.status ?? "active",
        }));

        setAdministratives(normalized);

        if (!Array.isArray(payload)) {
          setTotalPage(Math.max(1, Number(payload?.totalPage) || 1));
          if (payload?.overview) {
            setOverview({
              total: payload.overview.total ?? 0,
              cntActive: payload.overview.cntActive ?? 0,
              cntInActive: payload.overview.cntInActive ?? 0,
            });
          } else {
            setOverview({
              total: normalized.length,
              cntActive: normalized.filter((m) => m.status === "active").length,
              cntInActive: normalized.filter((m) => m.status === "inactive")
                .length,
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
        setAdministratives([]);
        SwalAlert({
          status: "error",
          title: "Có lỗi xảy ra",
          message: ex.message,
          time: 3000,
        });
      });
  }, [apiUrl, reload, currentPage, statusFilter, facultyFilter, search]);

  return (
    <div className="management">
      <div className="page-header">
        <div>
          <h2>Quản lý lớp hành chính</h2>
          <p>Quản lý danh sách các lớp hành chính trực thuộc trường</p>
        </div>

        <Link to={"create"}>
          <button className="btn-primary">
            <Plus size={18} />
            Thêm lớp hành chính
          </button>
        </Link>
      </div>

      <div className="statistics">
        <div className="stat-card">
          <div className="stat-icon purple">
            <Building2 size={22} />
          </div>
          <div>
            <p>Tổng số lớp hành chính</p>
            <h3>{overview.total}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Đang hoạt động</p>
            <h3>{overview.cntActive}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <p>Ngừng hoạt động</p>
            <h3>{overview.cntInActive}</h3>
          </div>
        </div>
      </div>

      <div className="content">
        <div className="toolbar">
          <div className="search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm mã lớp hành chính, tên lớp hành chính, khoa..."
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
            <option value="all">Tất cả khoa/ngành</option>
            {faculties.map((f) => {
              const optionValue = f.id ?? f.major_id ?? f.faculty_id;
              return (
                <option key={optionValue} value={optionValue}>
                  {f.faculty_name || f.major_name || optionValue}
                </option>
              );
            })}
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

        <div className="table-header">
          <h3>Danh sách lớp hành chính</h3>
          <span>{administratives.length} lớp hành chính</span>
        </div>

        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã lớp hành chính</th>
                <th>Tên lớp hành chính</th>
                <th>Khoa/Ngành quản lý</th>
                <th>Giảng viên cố vấn</th>
                <th>Mô tả</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {administratives.map((administrative, index) => (
                <tr key={administrative.id}>
                  <td>{(currentPage - 1) * 10 + index + 1}</td>
                  <td>
                    <span className="code">
                      {administrative.administrative_code}
                    </span>
                  </td>
                  <td className="name">{administrative.administrative_name}</td>
                  <td>
                    {administrative.faculty_name ||
                      (administrative.faculty_id
                        ? `#${administrative.faculty_id}`
                        : "-")}
                  </td>
                  <td>
                    {administrative.lecturer_name ||
                      administrative.lecturer_id ||
                      "Chưa phân công"}
                  </td>
                  <td className="description">{administrative.description}</td>
                  <td>
                    <span className={`status ${administrative.status}`}>
                      {administrative.status === "active"
                        ? "Hoạt động"
                        : "Ngừng hoạt động"}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="action-edit"
                        title="Chỉnh sửa"
                        onClick={() =>
                          navigate(
                            `edit/${encodeURIComponent(administrative.id)}`,
                          )
                        }
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="action-delete"
                        title="Xóa"
                        onClick={() => handleDelete(administrative.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {administratives.length === 0 && (
                <tr>
                  <td colSpan="10" className="empty">
                    Không tìm thấy lớp hành chính phù hợp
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
