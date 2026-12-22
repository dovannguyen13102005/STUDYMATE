const translations={
  "Thấp": "Low",
  "Vừa": "Medium",
  "Cao": "High",
  "Đã lưu và cập nhật lịch học": "Saved and updated your schedule",
  "Đã mở bản mẫu": "Demo workspace opened",
  "Đã mở dữ liệu cá nhân": "Personal workspace opened",
  "Hôm nay": "Today",
  "Ngày mai": "Tomorrow",
  "Quá hạn · ": "Overdue · ",
  "Xong": "Done",
  "Không có bài tập trong mục này.": "No tasks in this view.",
  "Thêm bài tập": "Add task",
  "Thêm môn": "Add course",
  "Cần làm": "To do",
  "Đã xong": "Done",
  "Tất cả": "All",
  "Chưa có buổi học trong ngày này.": "No sessions scheduled for this day.",
  "Đã chuyển đến buổi học tiếp theo": "Showing your next study session",
  "Hãy kiểm tra bài tập và giờ rảnh": "Check your tasks and availability",
  "Thêm giờ rảnh": "Add time slot",
  "Bản mẫu": "Demo",
  "Góc cá nhân": "Personal workspace",
  "Dùng dữ liệu cá nhân": "Use personal workspace",
  "Xem bản mẫu": "View demo",
  "Dữ liệu cá nhân": "Personal workspace",
  "Khung giờ có thể học": "Available study times",
  "Danh sách môn học": "My courses",
  "Lịch tự điều chỉnh theo thời gian còn trống. Chọn một dòng để sửa hoặc xóa.": "Your schedule adapts to your free time. Select a slot to edit or delete it.",
  "Chọn môn để đổi tên hoặc xóa.": "Select a course to rename or delete it.",
  "Chưa có dữ liệu. Dùng nút thêm ở trên để bắt đầu.": "Nothing here yet. Use the button above to get started.",
  "Hãy nhập tên.": "Please enter a name.",
  "Xóa mục này?": "Delete this item?",
  "Sửa môn học": "Edit course",
  "Thêm môn học": "Add course",
  "Tên môn": "Course name",
  "Tên môn đã tồn tại.": "This course name is already in use.",
  "Đã lưu môn học": "Course saved",
  "Hãy chuyển hoặc xóa bài tập của môn này trước.": "Move or delete the tasks in this course first.",
  "Sửa giờ rảnh": "Edit time slot",
  "Ngày": "Date",
  "Bắt đầu": "Start",
  "Kết thúc": "End",
  "Giờ kết thúc phải sau giờ bắt đầu.": "End time must be after start time.",
  "Khung giờ trùng lịch rảnh đã có. Hãy sửa khung giờ cũ.": "This overlaps an existing slot. Edit that slot instead.",
  "Sửa bài tập": "Edit task",
  "Tên bài tập": "Task name",
  "Môn học": "Course",
  "Hạn nộp": "Due date",
  "Ước tính (phút)": "Estimate (min)",
  "Còn lại (phút)": "Remaining (min)",
  "Ưu tiên": "Priority",
  "Độ khó": "Difficulty",
  "Dễ": "Easy",
  "Khó": "Hard",
  "Cập nhật tiến độ": "Update progress",
  "Số phút học thêm": "Minutes studied",
  "Số phút còn lại": "Minutes remaining",
  "Đã hoàn thành bài tập!": "Task complete!",
  "Chế độ sáng": "Light mode",
  "Chế độ tối": "Dark mode",
  "Sáng": "Light",
  "Tối": "Dark",
  "Máy": "System",
  "Cập nhật ": "Update ",
  "Ưu tiên ": "Priority · ",
  "Ghi giờ học": "Log study time",
  "Bài tập": "Tasks",
  "Lọc môn học": "Filter by course",
  "Mọi môn": "All courses",
  "Lịch học": "Schedule",
  "Tuần trước": "Previous week",
  "Về hôm nay": "Go to today",
  "Tuần sau": "Next week",
  "Giờ rảnh": "Free time",
  "Xếp lại lịch": "Replan",
  "bài đã xong": "completed",
  "Đã học": "Studied",
  "Dữ liệu lưu riêng trên trình duyệt này.": "Workspaces are stored separately in this browser.",
  "hoặc chỉnh hạn nộp trong Bài tập.": "or change the due date in Tasks.",
  "Giao diện": "Appearance",
  "Bảng màu": "Themes",
  "Chuyển động": "Motion",
  "Đóng": "Close",
  "Lưu": "Save",
  "Tổng quan": "Overview",
  "Không gian học tập": "Workspace",
  "Góc học tập": "Study space",
  "Trang chủ StudyMate": "StudyMate home",
  "Xóa": "Delete",
  "Đã hoàn thành bài tập": "Mark as complete",
  "Giờ rảnh trùng nhau được gộp khi lập lịch.": "Overlapping time slots are merged when scheduling.",
  "Anh đào": "Cherry blossom",
  "Rừng thông": "Pine forest",
  "Mùa thu": "Autumn",
  "Đại dương": "Ocean",
  "Tử đằng": "Wisteria"
}
const demoTitles={
 'Công nghệ phần mềm':'Software Engineering','Cơ sở dữ liệu':'Databases','Toán rời rạc':'Discrete Mathematics',
 'Vẽ sơ đồ Use Case':'Draw a use case diagram','Viết truy vấn SQL':'Write SQL queries',
 'Ôn tập lý thuyết đồ thị':'Review graph theory','Đặc tả yêu cầu phần mềm':'Specify software requirements',
 'Thiết kế mô hình ER':'Design an ER model'
}
let english=localStorage.getItem('studymate-language')==='en'
const tr=label=>english?translations[label]??label:label
function displayName(item){
 const name=item?.name||''
 return english && db.sample && Object.hasOwn(demoTitles,name)?demoTitles[name]:name
}
function applyLanguage(){
 document.documentElement.lang=english?'en':'vi'
 document.title='StudyMate · '+tr('Góc học tập')
 const button=document.querySelector('#language')
 button.textContent=english?'VI':'EN'
 button.title=english?'Chuyển sang Tiếng Việt':'Switch to English'
 button.setAttribute('aria-label',button.title)
 for(const [selector,text] of [['.brand','Trang chủ StudyMate'],['#palette','Giao diện'],['#profile','Không gian học tập']]){
  const node=document.querySelector(selector)
  node.title=tr(text)
  node.setAttribute('aria-label',node.title)
 }
}
function toggleLanguage(){
 english=!english
 localStorage.setItem('studymate-language',english?'en':'vi')
 document.querySelector('#toast').textContent=''
 applyLanguage()
 paint()
 render()
}
