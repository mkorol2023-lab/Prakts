// ============================================================
// Практична робота №4
// Робота з об'єктами в JavaScript. Прототипне наслідування
// Варіант 1 — «Система управління курсами»
// Варіант 2 — «Онлайн-магазин»
// ============================================================

// Допоміжна функція виводу: і в консоль, і на сторінку (блок з відповідним id)
function makeLogger(outId) {
  const out = document.getElementById(outId);
  return function (...args) {
    console.log(...args);
    if (out) out.textContent += args.join(" ") + "\n";
  };
}

// Допоміжна функція: наслідування через прототип
// Child.prototype -> Parent.prototype (використовується Object.create)
function inherit(Child, Parent) {
  Child.prototype = Object.create(Parent.prototype);
  Child.prototype.constructor = Child;
}

// ============================================================
// ВАРІАНТ 1 — Система управління курсами
// ============================================================

// Базовий прототип: спільні методи для Teacher і Student
function Person(name) {
  this.name = name;
  this.courses = []; // список курсів
}
Person.prototype.getInfo = function () {
  return this.constructor.name + ": " + this.name + " (курсів: " + this.courses.length + ")";
};
Person.prototype.getCourseTitles = function () {
  return this.courses.map(function (c) { return c.title; });
};

// Course: назва, список студентів, метод додавання студентів
function Course(title) {
  this.title = title;
  this.students = [];
  this.teacher = null;
}
Course.prototype.addStudent = function (student) {
  if (this.students.indexOf(student) === -1) {
    this.students.push(student);
    if (student.courses.indexOf(this) === -1) student.courses.push(this);
  }
  return this;
};

// Teacher наслідує Person: ім'я, список курсів, метод додавання курсів
function Teacher(name) {
  Person.call(this, name);
}
inherit(Teacher, Person);
Teacher.prototype.addCourse = function (course) {
  if (this.courses.indexOf(course) === -1) {
    this.courses.push(course);
    course.teacher = this;
  }
  return this;
};

// Student наслідує Person: ім'я, список курсів, метод перегляду курсів
function Student(name) {
  Person.call(this, name);
}
inherit(Student, Person);
Student.prototype.viewCourses = function () {
  return this.name + " навчається на курсах: " + (this.courses.length ? this.getCourseTitles().join(", ") : "—");
};
Student.prototype.enroll = function (course) {
  course.addStudent(this);
  return this;
};

function runVariant1() {
  const log = makeLogger("out1");
  document.getElementById("out1").textContent = "";
  log("=== Варіант 1: Система управління курсами ===");

  // Тестові об'єкти
  const js = new Course("JavaScript Basics");
  const html = new Course("HTML & CSS");
  const teacher = new Teacher("Ігор Тупичак");
  const anna = new Student("Анна");
  const petro = new Student("Петро");

  teacher.addCourse(js).addCourse(html);
  anna.enroll(js).enroll(html);
  petro.enroll(js);

  log(teacher.getInfo());
  log("Курси викладача:", teacher.getCourseTitles().join(", "));
  log(anna.viewCourses());
  log(petro.viewCourses());
  log("Студенти курсу «" + js.title + "»:", js.students.map(function (s) { return s.name; }).join(", "));
  log("Викладач курсу «" + html.title + "»:", html.teacher.name);

  // Перевірка прототипного ланцюжка
  log("--- Прототипне наслідування ---");
  log("anna instanceof Student:", anna instanceof Student);
  log("anna instanceof Person:", anna instanceof Person);
  log("Object.getPrototypeOf(Student.prototype) === Person.prototype:", Object.getPrototypeOf(Student.prototype) === Person.prototype);
  log("getInfo знаходиться у Person.prototype:", anna.hasOwnProperty("getInfo") === false && Person.prototype.hasOwnProperty("getInfo"));
}

// ============================================================
// ВАРІАНТ 2 — Онлайн-магазин
// ============================================================

// Базовий прототип з загальними методами
function Entity(name) {
  this.name = name;
}
Entity.prototype.getInfo = function () {
  return this.constructor.name + ": " + this.name;
};

// Product: назва, ціна, категорія
function Product(name, price, category) {
  Entity.call(this, name);
  this.price = price;
  this.category = category;
}
inherit(Product, Entity);
Product.prototype.getInfo = function () {
  return Entity.prototype.getInfo.call(this) + " — " + this.price.toFixed(2) + " грн (" + this.category + ")";
};

// Order: список товарів, загальна сума, метод додавання товару
let orderCounter = 0;
function Order() {
  Entity.call(this, "Замовлення #" + (++orderCounter));
  this.items = [];
  this.total = 0;
}
inherit(Order, Entity);
Order.prototype.addProduct = function (product) {
  this.items.push(product);
  this.total += product.price;
  return this;
};
Order.prototype.getInfo = function () {
  return Entity.prototype.getInfo.call(this) + ": " +
    this.items.map(function (p) { return p.name; }).join(", ") +
    " | Разом: " + this.total.toFixed(2) + " грн";
};

// Customer: ім'я, список замовлень, метод перегляду замовлень
function Customer(name) {
  Entity.call(this, name);
  this.orders = [];
}
inherit(Customer, Entity);
Customer.prototype.addOrder = function (order) {
  this.orders.push(order);
  return this;
};
Customer.prototype.viewOrders = function () {
  if (!this.orders.length) return this.name + " ще не має замовлень";
  return this.name + " — замовлення:\n  " + this.orders.map(function (o) { return o.getInfo(); }).join("\n  ");
};

function runVariant2() {
  const log = makeLogger("out2");
  document.getElementById("out2").textContent = "";
  orderCounter = 0;
  log("=== Варіант 2: Онлайн-магазин ===");

  // Тестові об'єкти
  const laptop = new Product("Ноутбук", 25999, "Електроніка");
  const mouse = new Product("Миша", 499.5, "Аксесуари");
  const book = new Product("Книга JavaScript", 350, "Книги");

  const order1 = new Order().addProduct(laptop).addProduct(mouse);
  const order2 = new Order().addProduct(book);

  const customer = new Customer("Олена");
  customer.addOrder(order1).addOrder(order2);

  log(laptop.getInfo());
  log(mouse.getInfo());
  log(order1.getInfo());
  log(customer.viewOrders());
  log("Загальна сума всіх замовлень:", (order1.total + order2.total).toFixed(2), "грн");

  // Перевірка прототипного ланцюжка
  log("--- Прототипне наслідування ---");
  log("customer instanceof Customer:", customer instanceof Customer);
  log("customer instanceof Entity:", customer instanceof Entity);
  log("Object.getPrototypeOf(Product.prototype) === Entity.prototype:", Object.getPrototypeOf(Product.prototype) === Entity.prototype);
}

// ============================================================
// Запуск
// ============================================================
runVariant1();
runVariant2();
document.getElementById("run1").addEventListener("click", runVariant1);
document.getElementById("run2").addEventListener("click", runVariant2);
