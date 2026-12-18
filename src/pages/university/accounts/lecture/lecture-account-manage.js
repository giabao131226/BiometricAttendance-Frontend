
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  GraduationCap,
  CheckCircle,
  XCircle,
  Users
} from "lucide-react";
import "../../../../styles/lecture/lecture-manage.css";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import SwalAlert from "../../../../components/SwalAlert/swal-alert";
import Pagination from "../../../../components/Pagination/pagination";

export default function LectureAccountManage() {
  const [lectures, setLectures] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [facultyFilter, setFacultyFilter] = useState("all");
  const [departmentFilter,setDepartmentFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [reload, setReload] = useState(false);
  const [overview, setOverview] = useState({});
  const [faculties, setFaculties] = useState([]);
  const [departments,setDepartments] = useState([]);
  const [filteredDepartment,setFilteredDepartment] = useState([]);

  const apiUrl = process.env.REACT_APP_BACKEND_URL;
  const navigate = useNavigate();

  const handleUpdateDepartmentFiltered = (faculty_id) => {
    if(faculty_id === "all"){
      setFilteredDepartment(departments);
      return;
    }
    setFilteredDepartment(departments.filter(department => department.faculty_id == faculty_id));
  }

  const handleDelete = async (id) => {
    console.log(id);
    const result = await Swal.fire({
      title: "Bạn có chắc chắn?",
      text: "Bạn có chắc chắn muốn xóa giảng viên này không? Thao tác này có thể ảnh hưởng đến các dữ liệu liên quan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xác nhận xóa",
      cancelButtonText: "Hủy bỏ",
      confirmButtonColor: "#f06548",
      cancelButtonColor: "#6c757d",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      fetch(`${apiUrl}/university/account/lecture/delete/${id}`, {
        method: "PATCH",
        credentials: "include",
      })
        .then(async (res) => {
          const data = await res.json();

          if (!res.ok) {
            throw new Error(
              data.detail?.message || "Không thể xóa giảng viên."
            );
          }

          return data;
        })
        .then((data) => {
          if (data.success) {
            SwalAlert({
              status: data.success,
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

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  useEffect(() => {
    fetch(
      `${apiUrl}/university/account/lecture?page=${currentPage}&status=${statusFilter}&faculty_id=${facultyFilter}&department_id=${departmentFilter}&keyword=${encodeURIComponent(search)}`,
      {
        method: "GET",
        credentials: "include",
      }
    )
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.detail?.message || "Không thể lấy dữ liệu giảng viên."
          );
        }

        return data;
      })
      .then((data) => {
        console.log(data);
        if (data.success) {
          setLectures(data.lectures);
          setCurrentPage(data.currentPage ?? data.page);
          setTotalPage(data.totalPage);
          setOverview(data.overview);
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
  }, [apiUrl, reload, currentPage, statusFilter, facultyFilter,departmentFilter, search]);

  useEffect(() => {
    fetch(`${apiUrl}/university/faculty`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.detail?.message || "Không thể lấy dữ liệu khoa."
          );
        }

        return data;
      })
      .then((data) => {
        console.log(data);
        if (data.success) {
          setFaculties(data.faculties);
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
  }, [apiUrl]);

  useEffect(() => {
    fetch(`${apiUrl}/university/department`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.detail?.message || "Không thể lấy dữ liệu bộ môn."
          );
        }

        return data;
      })
      .then((data) => {
        if (data.success) {
          setDepartments(data.departments)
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
  }, [apiUrl]);
  return (
    <div className="lecture-management">
      <div className="lecture-page-header">
        <div>
          <h2>Quản lý giảng viên</h2>
          <p>Quản lý danh sách giảng viên của trường</p>
        </div>

        <Link to={"create"}>
          <button className="lecture-btn-primary">
            <Plus size={18} />
            Thêm giảng viên
          </button>
        </Link>
      </div>

      <div className="lecture-statistics">
        <div className="lecture-stat-card">
          <div className="lecture-stat-icon purple">
            <Users size={22} />
          </div>
          <div>
            <p>Tổng số giảng viên</p>
            <h3>{overview.total ?? 0}</h3>
          </div>
        </div>

        <div className="lecture-stat-card">
          <div className="lecture-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Đang hoạt động</p>
            <h3>{overview.cntActive ?? 0}</h3>
          </div>
        </div>

        <div className="lecture-stat-card">
          <div className="lecture-stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <p>Ngừng hoạt động</p>
            <h3>{overview.cntInActive ?? 0}</h3>
          </div>
        </div>
      </div>

      <div className="lecture-content">
        <div className="lecture-toolbar">
          <div className="lecture-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm mã giảng viên, họ tên, email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={handleStatusChange}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng hoạt động</option>
          </select>

          <select
            value={facultyFilter}
            onChange={(e) => {
              setFacultyFilter(e.target.value);
              handleUpdateDepartmentFiltered(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Tất cả khoa</option>
            {faculties.map((faculty) => (
              <option key={faculty.id} value={faculty.id}>
                {faculty.faculty_name}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Tất cả bộ môn</option>
            {filteredDepartment.map((department) => (
              <option key={department.id} value={department.id}>
                {department.department_name}
              </option>
            ))}
          </select>
        </div>

        <div className="lecture-table-header">
          <h3>Danh sách giảng viên</h3>
          <span>{lectures.length} giảng viên</span>
        </div>

        <div className="lecture-table-wrapper">
          <table className="lecture-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã giảng viên</th>
                <th>Họ và tên</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Khoa</th>
                <th>Trình độ</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {lectures.map((lecture, index) => (
                <tr key={lecture.lecture_id}>
                  <td>{(currentPage - 1) * 10 + index + 1}</td>

                  <td>
                    <span className="lecture-code">
                      {lecture.lecture_code}
                    </span>
                  </td>

                  <td className="lecture-name">
                    {lecture.name}
                  </td>

                  <td>{lecture.email}</td>

                  <td>{lecture.phone}</td>

                  <td className="lecture-faculty">
                    {lecture.faculty_name}
                  </td>

                  <td>{lecture.degree}</td>

                  <td>
                    <span className={`lecture-status ${lecture.status}`}>
                      {lecture.status === "active"
                        ? "Hoạt động"
                        : "Ngừng hoạt động"}
                    </span>
                  </td>

                  <td>
                    <div className="lecture-actions">
                      <button
                        className="lecture-action-edit"
                        title="Chỉnh sửa"
                        onClick={() =>
                          navigate(`edit/${lecture.account_id}`)
                        }
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="lecture-action-delete"
                        title="Xóa"
                        onClick={() =>
                          handleDelete(lecture.account_id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {lectures.length === 0 && (
                <tr>
                  <td colSpan="9" className="lecture-empty">
                    Không tìm thấy giảng viên phù hợp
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