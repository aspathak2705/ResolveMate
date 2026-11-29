# Google Apps Script Setup Guide — ResolveMate Forms Bridge

This guide fixes the Apps Script trigger configuration issue where the GUI trigger dialog shows:
`"You cannot create a trigger without a target function, please add functions to the attached script."`

---

## Why the GUI Trigger Failed

1. **Standalone Project vs Bound Project**: Your Apps Script project (`ResolveMate Forms Bridge`) is a **standalone script** at `script.google.com`. It is not container-bound inside the Google Form.
2. In standalone projects, Google's manual trigger GUI only supports **Time-driven** or **Calendar** events—the "From form" option is disabled or does not list functions.
3. **The Solution**: Use the programmatic installer function `setupTriggers()`. It connects directly to your Employee Investigation Google Form by ID and installs the form-submit trigger via script code in one click.

---

## 3-Step Setup Procedure

### Step 1: Paste Script and Save
1. Open your project at [script.google.com](https://script.google.com) (named **ResolveMate Forms Bridge**).
2. Open `Code.gs`.
3. Replace all existing text with the complete contents of [`scripts/google-apps-script-bridge.js`](file:///scripts/google-apps-script-bridge.js).
4. **Click the floppy disk icon (Save)** or press `Ctrl + S` / `Cmd + S`.

---

### Step 2: Configure Script Properties
1. On the left sidebar, click the **Gear icon (Project Settings)**.
2. Scroll down to **Script Properties** and click **Edit script properties**.
3. Add the following **3 properties**:

| Property Name | Example / Value | Description |
|---|---|---|
| `EMPLOYEE_FORM_ID` | `1FAIpQLSc...` or Form ID | The ID of your **Employee Investigation Google Form** (from the editing URL: `https://docs.google.com/forms/d/<FORM_ID>/edit`) |
| `RESOLVEMATE_WEBHOOK_URL` | `https://your-domain.com/api/integrations/google-forms/webhook` | Your public HTTPS endpoint or active tunnel URL (e.g., ngrok/Cloudflare Tunnel). **Google cannot reach `localhost`.** |
| `RESOLVEMATE_WEBHOOK_SECRET` | Matches `GOOGLE_FORMS_WEBHOOK_SECRET` in `.env.local` | The shared secret used to authenticate form submissions. |

4. Click **Save script properties**.

---

### Step 3: Run the Programmatic Installer
1. Click the **Editor icon (`<>`)** on the left sidebar to return to `Code.gs`.
2. In the toolbar at the top (next to "Debug"), select function: **`setupTriggers`**.
3. Click **Run** (the play icon).
4. Google will display **Authorization Required**:
   - Click **Review permissions**.
   - Choose your Google Account.
   - Click **Advanced** (at the bottom of the prompt).
   - Click **Go to ResolveMate Forms Bridge (unsafe)**.
   - Click **Allow**.
5. Once authorized, the script runs immediately. Look at the **Execution log** at the bottom:
   ```
   📋 Connected to Form: 'ResolveMate Employee Investigation' (ID: ...)
   ✅ SUCCESS! Trigger installed successfully.
   Target Function : onEmployeeFormSubmit
   ```

**That's it!** You do NOT need to configure the manual Triggers dialog. Google will now run `onEmployeeFormSubmit` every time an employee submits the form.

---

## Testing Your Webhook Connectivity (Optional)

In the Apps Script toolbar dropdown, select **`testWebhookConnection`** and click **Run**.
- If your webhook is reachable, the Execution Log displays:
  `✅ SUCCESS! ResolveMate Webhook is reachable and authenticated. (HTTP 200)`
- If your URL points to localhost or is offline, it displays an error explaining why Google cannot reach it.

---

## Form Target Confirmation

- **Connected Form**: **Employee Investigation Form** (`EMPLOYEE_FORM_ID`).
- **Customer Complaint Form**: Kept separate. It is NOT forwarded to the internal employee investigation webhook.
