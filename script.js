// OOP: Student class stores each student's information and attendance status.
class Student {
  constructor(name,id){this.name=name;this.id=id;this.status="Unmarked";}
  markPresent(){this.status="Present";}
  markAbsent(){this.status="Absent";}
}
// AttendanceManager handles the class list and browser storage.
class AttendanceManager {
  constructor(){this.key="brielAttendanceRecords";this.students=[];this.load();}
  add(name,id){if(this.students.some(s=>s.id.toLowerCase()===id.toLowerCase()))return false;this.students.push(new Student(name,id));this.save();return true;}
  mark(id,status){const s=this.students.find(x=>x.id===id);if(!s)return;if(status==="Present")s.markPresent();else s.markAbsent();this.save();}
  remove(id){this.students=this.students.filter(s=>s.id!==id);this.save();}
  reset(){this.students.forEach(s=>s.status="Unmarked");this.save();}
  save(){localStorage.setItem(this.key,JSON.stringify(this.students));}
  load(){try{this.students=JSON.parse(localStorage.getItem(this.key)||"[]").map(x=>Object.assign(new Student(x.name,x.id),{status:x.status}));}catch{this.students=[];}}
  summary(){const total=this.students.length,present=this.students.filter(s=>s.status==="Present").length,absent=this.students.filter(s=>s.status==="Absent").length,marked=present+absent;return{total,present,absent,rate:marked?Math.round(present/marked*100):0};}
}
class AttendanceApp {
  constructor(manager){this.m=manager;this.body=document.getElementById("studentTableBody");document.getElementById("studentForm").addEventListener("submit",e=>this.add(e));document.getElementById("searchInput").addEventListener("input",()=>this.render());document.getElementById("resetDayBtn").addEventListener("click",()=>{if(confirm("Reset all attendance statuses?")){this.m.reset();this.render();}});document.getElementById("todayDate").textContent=new Date().toLocaleDateString();this.render();}
  add(e){e.preventDefault();const name=document.getElementById("studentName").value.trim(),id=document.getElementById("studentId").value.trim(),msg=document.getElementById("formMessage");if(!name||!id)return;const ok=this.m.add(name,id);msg.textContent=ok?"Student added successfully.":"That student ID already exists.";msg.style.color=ok?"#16865b":"#c34b4b";if(ok)e.target.reset();this.render();}
  action(text,fn){const b=document.createElement("button");b.className="action";b.textContent=text;b.type="button";b.addEventListener("click",fn);return b;}
  render(){const s=this.m.summary();for(const [id,value] of Object.entries({totalCount:s.total,presentCount:s.present,absentCount:s.absent,attendanceRate:s.rate+"%"}))document.getElementById(id).textContent=value;const q=document.getElementById("searchInput").value.toLowerCase();const list=this.m.students.filter(x=>x.name.toLowerCase().includes(q)||x.id.toLowerCase().includes(q));this.body.replaceChildren();if(!list.length){const r=document.createElement("tr"),c=document.createElement("td");c.colSpan=4;c.className="empty";c.textContent="No students found. Add a student above.";r.append(c);this.body.append(r);return;}for(const s of list){const r=document.createElement("tr");for(const value of [s.name,s.id]){const c=document.createElement("td");c.textContent=value;r.append(c);}const st=document.createElement("td");st.className=s.status.toLowerCase();st.textContent=s.status;r.append(st);const a=document.createElement("td");a.append(this.action("Present",()=>{this.m.mark(s.id,"Present");this.render();}),this.action("Absent",()=>{this.m.mark(s.id,"Absent");this.render();}),this.action("Delete",()=>{if(confirm("Delete "+s.name+"?")){this.m.remove(s.id);this.render();}}));r.append(a);this.body.append(r);}}
}
document.addEventListener("DOMContentLoaded",()=>new AttendanceApp(new AttendanceManager()));