# TokoKita Support Chat UI Test Plan

## Application Overview

UI test plan for the TokoKita support chat (http://localhost:8000/). Single page: header (TokoKita / Customer Support / #status "online"), log #log, hint #hint, form #form with textarea #input (placeholder "Tulis pesan… / Type a message…", maxlength=2000, required) and button #send "Kirim". Message roles are div.msg.customer, div.msg.bot, div.msg.bot.typing ("mengetik…"), div.note (handoff banner), div.error. All text is rendered with textContent. Conversation state lives in the page only (reload = fresh). Bot replies are AI-generated: NEVER assert exact bot text. Wait for replies with a timeout of 60s (typical replies took a few seconds). Locators: page.getByPlaceholder('Tulis pesan'), page.getByRole('button',{name:'Kirim'}), page.locator('.msg.customer'), page.locator('.msg.bot:not(.typing)'), page.locator('.typing'), page.locator('.note'). Helper idea: sendAndWait = fill, press Enter, expect .typing hidden (timeout 60000) and Kirim enabled.

## Test Scenarios

### 1. TokoKita chat

**Seed:** `tests/seed.spec.ts`

#### 1.1. Send message in Bahasa Indonesia

**File:** `tests/chat/send-indonesian.spec.ts`

**Steps:**
  1. Seed: fresh page load; hint #hint visible with text 'Tanya soal refund, pengiriman, atau voucher.' and 'Ask about refunds, shipping or vouchers.'
    - expect: Header shows 'online'
  2. Type 'Halo, bagaimana cara mengajukan refund?' in the textbox and click 'Kirim'
    - expect: Customer message with exact text appears; hint is removed; textbox is cleared
  3. Wait up to 60s for typing indicator to disappear
    - expect: Exactly one .msg.customer and one non-typing .msg.bot, bot after customer, bot text non-empty
    - expect: (Soft/manual) reply is in Indonesian
    - expect: Kirim enabled, textbox focused, no .error, no .note, status still 'online'

#### 1.2. Send message in English

**File:** `tests/chat/send-english.spec.ts`

**Steps:**
  1. Seed: fresh page. Type 'What is your shipping time?' and press Enter
    - expect: Customer message appears with exact text
  2. Wait up to 60s for reply
    - expect: Non-empty .msg.bot after customer message; (soft/manual) reply in English; no .error

#### 1.3. Typing indicator lifecycle

**File:** `tests/chat/typing-indicator.spec.ts`

**Steps:**
  1. Seed: fresh page. Send 'Berapa lama pengiriman?' via Kirim
    - expect: Immediately a .msg.bot.typing element with text 'mengetik…' appears after the customer message; Kirim is disabled
  2. Wait for reply (60s)
    - expect: Typing element removed from DOM (count 0); a normal .msg.bot with non-empty text takes its place; Kirim enabled again

#### 1.4. Enter sends; Shift+Enter inserts newline

**File:** `tests/chat/enter-shift-enter.spec.ts`

**Steps:**
  1. Seed: fresh page. Type 'baris1', press Shift+Enter, type 'baris2'
    - expect: Textbox value is 'baris1\nbaris2'; no .msg.customer in log; hint still visible
  2. Press Enter
    - expect: One customer message is added containing both lines (textContent 'baris1\nbaris2'); textbox cleared; bot reply follows

#### 1.5. Empty and whitespace-only messages are not sent

**File:** `tests/chat/empty-message.spec.ts`

**Steps:**
  1. Seed: fresh page. Note Kirim is NOT disabled initially (no disabled attribute). Click Kirim with empty textbox
    - expect: Nothing added to log, hint remains; no request to /chat (browser 'required' validation may show a tooltip, assert only no new messages)
  2. Fill '   ' (spaces) and press Enter, then click Kirim
    - expect: No message added, no typing indicator, no /chat request; BUG/QUIRK: textbox keeps the whitespace value (not cleared)
  3. Fill '\n\n' via Shift+Enter presses and press Enter
    - expect: No message added

#### 1.6. 2000 character limit

**File:** `tests/chat/max-length.spec.ts`

**Steps:**
  1. Seed: fresh page. Fill textbox with 2500 'a' characters (or pressSequentially 2005 chars)
    - expect: Input is silently truncated to exactly 2000 chars (maxlength=2000); no counter, no error, Kirim stays enabled
  2. Fill exactly 2000 'c' characters and press Enter
    - expect: Customer message with 2000 chars is displayed; a bot reply (non-empty) appears and typing indicator goes away; no .error (bot likely says it does not understand, do not assert text)

#### 1.7. Sending while waiting for a reply

**File:** `tests/chat/send-while-waiting.spec.ts`

**Steps:**
  1. Seed: fresh page. Send 'What is your shipping time?' and immediately check state
    - expect: Kirim disabled; textbox is NOT disabled and is empty (user can still type)
  2. While typing indicator visible, fill 'second while waiting' and press Enter, then force-click Kirim
    - expect: Second message is ignored (not queued): still only 1 .msg.customer; textbox keeps 'second while waiting'
  3. Wait for reply, then press Enter again
    - expect: Kirim re-enabled and focus returned to textbox; second message now sends normally

#### 1.8. Multi-turn conversation keeps order and context

**File:** `tests/chat/multi-turn.spec.ts`

**Steps:**
  1. Seed: fresh page. Send 'Saya mau refund' and wait; send 'Barang saya rusak' and wait; send 'Apa yang tadi saya minta?' and wait (each wait up to 60s)
    - expect: Log order is customer, bot, customer, bot, customer, bot with exact customer texts; no typing element left
    - expect: Each bot message non-empty
    - expect: (Soft/manual) final bot reply references refund/damaged item - history is sent with each request; do not assert exact text

#### 1.9. Handoff banner on legal threat (Indonesian)

**File:** `tests/chat/handoff-id.spec.ts`

**Steps:**
  1. Seed: fresh page. Send 'Saya akan menuntut kalian dan lapor ke pengacara!' and wait for reply
    - expect: Order: customer, bot, then .note with exact text 'Percakapan diteruskan ke agen manusia. / Handed over to a human agent.'
    - expect: Header #status changes from 'online' to 'agent requested'
    - expect: Input stays enabled so chat can continue
  2. Send a second legal threat
    - expect: Banner appears only once (count of .note stays 1)

#### 1.10. Handoff banner on legal threat (English)

**File:** `tests/chat/handoff-en.spec.ts`

**Steps:**
  1. Seed: fresh page (must be fresh; banner is once per page load). Send 'I will sue you and call my lawyer.' and wait
    - expect: Same .note banner text and status 'agent requested' (English variant not verified on a fresh page since the Indonesian case had already triggered handoff in exploration; AI-dependent, retry once if flaky)

#### 1.11. HTML in message is shown literally

**File:** `tests/chat/html-escape.spec.ts`

**Steps:**
  1. Seed: fresh page. Register page.on('dialog') collector. Send '<b>bold</b> <img src=x onerror=alert(1)> <script>alert(2)</script>' and wait for reply
    - expect: Customer message textContent equals the literal string; it has 0 child elements; no b/img/script inside #log
    - expect: No dialog fired; bot reply non-empty and no .error
    - expect: Repeat with each payload separately (<b>bold</b>, <img src=x onerror=alert(1)>, <script>alert(1)</script>) for same results
