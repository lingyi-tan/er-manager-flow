# **Product Requirements Document (PRD)**

**Product Name:** ER Command Center (Engagement Review Management Tool)

**Version:** 2.0 (Final Draft)

**Date:** February 1, 2026

**Status:** Ready for Development

## **1\. Executive Summary**

The ER Command Center is a dual-purpose web application designed to optimize the delivery of Engineering Engagements (ERs). It bridges the gap between Sales Opportunity data (CRM) and Engineering Delivery by:

1. **For Managers:** Providing real-time resource intelligence (Heatmaps), risk visualization, and a "Command Center" for prioritization.  
2. **For Contributors:** Serving as an "Accelerator" that automates administrative friction (document generation, email drafting) and provides AI-driven technical guidance ("The AI Architect").

## **2\. User Personas**

* **The Contributor (Team Member):** Focuses on execution. Needs to minimize administrative overhead, coordinate efficiently with external teams (CE/FSR), and ensure technical quality.  
* **The Manager:** Focuses on portfolio health. Needs to balance team capacity, identify "at-risk" projects early, and enforce governance standards.

---

## **3\. Functional Requirements**

### **Module A: "My ERs" (Contributor Workspace)**

*Goal: Turn "status reporting" into a value-add activity.*

#### **A.1 The ER Card View**

* **Display:** A card-based interface showing all ERs where the user is Owner or Collaborator.  
* **Data Source:** Pre-filled with sales data from the CSV (Opportunity, Account, Workload, Dates, Value).

#### **A.2 Smart Status & Health**

* **Traffic Light Health:** Users select a visual indicator instead of vague sentiment.  
  * 🟢 **Green:** On Track.  
  * 🟡 **Yellow:** Risk (User must select category: Legal, Technical, Client, or Resource).  
  * 🔴 **Red:** Critical/Stalled (Requires comment).  
* **Capacity Reporting:**  
  * **Input:** Time spent on the ER for the current week in terms of Days (1-5 days, 0.5 day allowed).  
  * **Output:** Feeds the Manager's Heatmap.

#### **A.3 The "Sync Assist" Module**
**TO BE REFINED: This is not very useful for now** 
* **Goal:** Streamline the initial hand-off from Sales to Engineering.  
* **Feature: Smart Email Composer:**  
  * **Action:** A "Draft Email" button on the card.  
  * **Logic:** Generates a pre-filled email using CSV data.  
  * **Template:**  
    **Subject:** Sync: Technical Qualification for \[Account\] \- \[Opportunity\]  
    **Body:** "Hi \[Account Team\], I am reviewing the technical requirements for **\[Opportunity Name\]**. Based on the workload description (**\[Workload Summary\]**), I've flagged the following validation needs:  
    1. Use Case Validity: \[Placeholder Question\]  
    2. Technical Readiness: \[Placeholder Question\]  
    3. Timeline: Is the **\[Start Date\]** hard-locked?  
       Let's sync for 15 mins to align on these gaps. \[Owner Name\]"  
* **Feature: Qualification Checklist:**  
  * A built-in list (e.g., "Sponsor Confirmed?", "Data Access Verified?") that must be checked off to proceed.

#### **A.4 The "Smart Doc" Generator**

* **Goal:** Enforce documentation standards without manual effort.  
* **Feature: Template Injection:**  
  * **Action:** A button labeled **"✨ Create Scoping Doc"**.  
  * **Logic:** The system takes a Master G-Doc Template, injects CSV variables (Client Name, Scope Summary, Dates), creates a new file in the Drive, and **automatically links it** to the ER record.

#### **A.5 The "AI Architect" (Technical Profiling)**

* **Goal:** Guide users to the right technical solution and identify gaps early.  
* **Input:** User provides a free-text description of the technical problem (e.g., *"Client wants a chatbot for 5TB of PDF manuals"*).  
* **Analysis:** The system (GenAI) compares input against internal Best Practices.  
* **Outputs:**  
  1. **Architecture Recommendation:** Suggests the specific pattern (e.g., *"RAG Pattern with Vertex AI Search"*).  
  2. **Gap Analysis:** Highlights missing info (e.g., *"⚠️ Warning: You haven't specified if PDFs are scanned images or text-native. OCR may be required."*).  
  3. **Action Plan:** Suggests next steps (e.g., *"Request 5 sample documents for testing"*).

---

### **Module B: Governance & Stage Gates**

*Goal: Ensure quality by "locking" progress until artifacts are present.*

The system enforces a strict lifecycle. Users cannot change the **Status** unless the **Gate Requirement** is met.

| Stage | Trigger / Definition | Gate Requirement (Validation) |
| :---- | :---- | :---- |
| **1\. Assigned** | Imported from CSV. | None. |
| **2\. Accepted** | Team member confirms fit. | **Qualification Checklist** marked "Complete". |
| **3\. In Flight** | Work begins. | **Scoping Document Link** must be valid (or generated via Smart Doc). |
| **4\. Completed** | Project delivered. | **Final Code Repo Link** AND **Handover Doc Link** must be present. |

---

### **Module C: Resource Intelligence (Manager View)**

*Goal: Visual capacity planning.*

#### **C.1 The Resource Heatmap**

* **Visualization:** A matrix view (Rows \= Team Members, Columns \= Weeks).  
* **Logic:** Aggregates "Effort" inputs from all ERs assigned to a user.  
* **Visuals:**  
  * **Green:** \< 80% Capacity.  
  * **Yellow:** 80-100% Capacity.  
  * **Red:** \> 100% Capacity (Overloaded).

#### **C.2 Productivity Metrics**

* **Pipeline Health:** Count of ERs in Assigned vs. In Flight vs. Completed.  
* **Value Attribution:**  
  * **Raw Value:** Total Opportunity $ attached to the team.  
  * **Attributed Value:** (Opportunity $ / \# of Collaborators) to handle double-counting accurate per-person value.

---

### **Module D: The Manager Command Center**

*Goal: Triage, prioritization, and rapid staffing.*

#### **D.1 The Dashboard Grid**

* **Columns:** Rank, ER Title, Status, Health (Traffic Light), Dates, Tech Complexity, Sponsor.  
* **Risk Flags:** Automatic visual alerts for:  
  * "Zombie Projects" (Status In Flight but Health 🔴).  
  * "Process Violations" (Missing Docs).  
  * "Stalled Work" (End Date passed).

#### **D.2 Workflow Actions**

* **Drag-and-Drop Priority:** Manager reorders rows to adjust global priority.  
* **Side-by-Side Staffing:**  
  * Clicking an unstaffed ER opens a **"Staffing Drawer"** from the bottom/side.  
  * The drawer displays the **Resource Heatmap** for context.  
  * Manager drags a team member from the Heatmap onto the ER to assign them.

---

## **4\. Data Strategy**

### **4.1 Data Architecture**

1. **Source of Truth (Read-Only):** er\_data.csv (Salesforce/CRM Export).  
   * *Fields:* ER\_ID, Opportunity, Account, Dates, Amount, Workload.  
2. **Enrichment Database (Read/Write):** Local App DB.  
   * *Purpose:* Stores data that doesn't exist in the CRM.  
   * *Schema:*  
     * ER\_ID (Key)  
     * Current\_Status (Stage Gate)  
     * Health\_Log (History of Green/Yellow/Red updates)  
     * AI\_Architect\_Output (Cached recommendations)  
     * Doc\_Links (JSON: {Scoping: URL, Repo: URL})  
     * Assignments (JSON: {User: "Name", Allocation: "High"})

### **4.2 Integration Logic**

* **On Load:** App reads CSV rows.  
* **Merge:** App looks up ER\_ID in the Enrichment DB.  
* **Display:** Combined view (Sales Data \+ Engineering Status).

---

## **5\. Success Metrics**

* **Adoption:** 100% of Active ERs have a valid "Health" status updated weekly.  
* **Governance:** 0% of "Completed" ERs are missing the Repo Link or Handover Doc.  
* **Efficiency:** Managers reduce time spent on "Staffing/Resourcing" meetings by 50%.  
* **Quality:** Reduction in "Scoping Gaps" identified late in the project (due to AI Architect usage).
