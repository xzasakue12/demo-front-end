# WAVEFORM

เปิด index.html ได้โดยตรง ร้านหูฟังจำลอง ข้อมูลสินค้าเป็นตัวอย่าง เก็บตะกร้าใน localStorage ไม่มีระบบส่งคำสั่งซื้อหรือชำระเงินจริง

Photos from Unsplash (https://unsplash.com/license), numbered 0–5:
- https://images.unsplash.com/photo-1546435770-a3e426bf472b
- https://images.unsplash.com/photo-1505740420928-5e560c06d30e
- https://images.unsplash.com/photo-1583394838336-acd977736f90
- https://images.unsplash.com/photo-1484704849700-f032a568e944
- https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46
- https://images.unsplash.com/photo-1545127398-14699f92334b
## Pulse One — Interactive 3D

[เปิดตัวอย่างออนไลน์](https://xzasakue12.github.io/demo-front-end/?motion=on) หรือรัน npm ci และ npm run build ก่อนเปิด index.html ในเบราว์เซอร์ที่รองรับ WebGL 2 แล้วเลื่อนหน้าเว็บเพื่อแยกชิ้นส่วน ซูมเข้าไดรเวอร์ และประกอบกลับ เลื่อนขึ้นเพื่อย้อนกลับ กด Play เพื่อเล่นต่อเนื่อง เลื่อนหรือกด Pause เพื่อหยุดอัตโนมัติ ลากซ้ายขวาเพื่อหมุน และกดชื่อชิ้นส่วนเพื่ออ่านรายละเอียด

เมื่อเปิดการลดการเคลื่อนไหวในระบบ เว็บเริ่มในโหมด Motion off ใช้แถบเลื่อนดูแต่ละช่วง หรือกด Motion on เพื่อเปิดการเคลื่อนไหวตามการเลื่อนหน้า ลิงก์ ?motion=on เปิดการเคลื่อนไหวเพื่อดูตัวอย่าง หากไม่มี WebGL 2 เว็บใช้ภาพนิ่งแทน

โมเดลสร้างจากรูปทรงสามมิติใน headphones.js เพื่อสาธิตการออกแบบ ไม่ใช่แบบวิศวกรรมของสินค้าจริง
- timeline.js คำนวณตำแหน่งตามระยะเลื่อน
- parts.js เชื่อมการเลื่อน การเล่น และการแสดงผล
- npm ci ติดตั้งเครื่องมือเฉพาะสำหรับแก้โค้ด
- npm test ตรวจการแยกและประกอบกลับบนหน้าจอหลายขนาด
- npm run build สร้าง model.js สำหรับเบราว์เซอร์ โดย GitHub Actions สร้างไฟล์นี้ใหม่ทุกครั้งที่เผยแพร่

Three.js (MIT): see THREE-LICENSE.txt. esbuild (MIT) is used at build time only. Pulse One uses a generated product image (pulse.webp) and a procedural 3D model.
