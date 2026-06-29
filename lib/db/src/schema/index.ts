import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionEn: text("description_en"),
  descriptionAr: text("description_ar"),
  status: text("status").notNull().default("planning"),
  progress: integer("progress").notNull().default(0),
  budget: doublePrecision("budget").notNull().default(0),
  spent: doublePrecision("spent").notNull().default(0),
  clientName: text("client_name").notNull(),
  clientId: integer("client_id"),
  location: text("location").notNull(),
  startDate: text("start_date"),
  endDate: text("end_date"),
  riskLevel: text("risk_level"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  status: text("status").notNull().default("todo"),
  priority: text("priority").notNull().default("medium"),
  assignee: text("assignee"),
  dueDate: text("due_date"),
  note: text("note"),
  photoUrl: text("photo_url"),
  noteUpdatedAt: timestamp("note_updated_at"),
  photoUpdatedAt: timestamp("photo_updated_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  deletedAt: timestamp("deleted_at"),
});

export const taskEvidenceLog = pgTable("task_evidence_log", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull(),
  field: text("field").notNull(),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  changedBy: text("changed_by"),
  changedAt: timestamp("changed_at").notNull().defaultNow(),
});

export const serviceTypes = pgTable("service_types", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionEn: text("description_en"),
  descriptionAr: text("description_ar"),
  icon: text("icon").notNull(),
});

export const serviceRequests = pgTable("service_requests", {
  id: serial("id").primaryKey(),
  serviceType: text("service_type").notNull(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  descriptionEn: text("description_en"),
  descriptionAr: text("description_ar"),
  status: text("status").notNull().default("pending"),
  budget: doublePrecision("budget"),
  location: text("location"),
  clientName: text("client_name").notNull(),
  assignedEngineer: text("assigned_engineer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionEn: text("description_en"),
  descriptionAr: text("description_ar"),
  category: text("category").notNull(),
  price: doublePrecision("price").notNull().default(0),
  unit: text("unit").notNull(),
  stock: integer("stock").notNull().default(0),
  supplierName: text("supplier_name").notNull().default(""),
  rating: doublePrecision("rating").notNull().default(0),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull(),
  type: text("type").notNull().default("order"),
  status: text("status").notNull().default("pending"),
  total: doublePrecision("total").notNull().default(0),
  supplierName: text("supplier_name").notNull(),
  itemsCount: integer("items_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  unit: text("unit").notNull(),
  unitAr: text("unit_ar").notNull(),
  quantity: doublePrecision("quantity").notNull().default(1),
  unitPrice: doublePrecision("unit_price").notNull().default(0),
});

export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  category: text("category").notNull(),
  rating: doublePrecision("rating").notNull().default(0),
  productsCount: integer("products_count").notNull().default(0),
  location: text("location").notNull(),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const contracts = pgTable("contracts", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  status: text("status").notNull().default("draft"),
  value: doublePrecision("value").notNull().default(0),
  party: text("party").notNull(),
  signedDate: text("signed_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  number: text("number").notNull(),
  status: text("status").notNull().default("unpaid"),
  amount: doublePrecision("amount").notNull().default(0),
  clientName: text("client_name").notNull(),
  dueDate: text("due_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const activity = pgTable("activity", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  messageEn: text("message_en").notNull(),
  messageAr: text("message_ar").notNull(),
  actor: text("actor"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const blueprints = pgTable("blueprints", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  description: text("description"),
  fileUrl: text("file_url").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull().default("application/pdf"),
  uploadedBy: text("uploaded_by").notNull(),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const blueprintComments = pgTable("blueprint_comments", {
  id: serial("id").primaryKey(),
  blueprintId: integer("blueprint_id").notNull(),
  authorName: text("author_name").notNull(),
  role: text("role").notNull(),
  comment: text("comment").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("client"),
  pushToken: text("push_token"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
