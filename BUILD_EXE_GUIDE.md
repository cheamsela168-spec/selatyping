# របៀបបង្កើតឯកសារ .exe សម្រាប់ Windows (Sela Typing)

បរិស្ថាននេះមិនអាចបង្កើតឯកសារ `.exe` ផ្ទាល់បានទេ (ព្រោះជាម៉ាស៊ីន Linux ដោយគ្មាន Wine/NSIS) ប៉ុន្តែអ្នកអាចបង្កើត `.exe` បានយ៉ាងងាយតាម **២ វិធី** ខាងក្រោម៖

## វិធីទី ១៖ ចុចតែម្តងលើ Windows (`build-exe.bat`)
1. ទាញយកគម្រោងនេះមកដាក់លើកុំព្យូទ័រ Windows។
2. ដំឡើង Node.js (LTS) ពី https://nodejs.org/ (ប្រសិនបើមិនទាន់មាន)។
3. ចុចពីរដង (double-click) លើឯកសារ **`build-exe.bat`** ។
4. រង់ចាំបន្តិច វានឹងបង្កើតឯកសារ `.exe` (ទាំង Installer និង Portable) នៅក្នុងថត `release/` ។

## វិធីទី ២៖ បង្កើតស្វ័យប្រវត្តិលើ GitHub Actions (មិនបាច់ដំឡើងអ្វីលើកុំព្យូទ័រ)
1. Push គម្រោងនេះទៅ GitHub repository របស់អ្នក។
2. ចូលទៅផ្ទាំង **Actions** → ជ្រើសរើស **Build Windows EXE** → ចុច **Run workflow**។
3. ពេលបញ្ចប់ សូមទាញយកឯកសារ **`SelaTyping-Windows-EXE`** ដែលមាន `.exe` នៅខាងក្នុង។

## ចំណាំ
- មុខងារហាត់វាយទាំងអស់ (**Practice, Lessons, Virtual Keyboard, Arcade Game, Analytics, Certificate**) ដំណើរការ Offline ទាំងស្រុងក្នុង `.exe` ។
- មុខងារ **AI Lesson Generator** ត្រូវការ Server និង `GEMINI_API_KEY`។
