# Deploy to Render

1. Go to render.com → New → Web Service
2. Connect GitHub repo: flawlesstracks/werewood-site
3. Settings:
   - Name: werewood-site
   - Environment: Node
   - Build Command: npm install
   - Start Command: node server.js
4. Environment Variables (add these in Render dashboard):
   - EMAIL_USER → your gmail
   - EMAIL_PASS → your app password
   - NOTIFY_EMAIL → your alert email
   - PORT → 4000
5. Click Deploy.
6. Once live, test: curl https://[render-url]/api/leads with test payload
