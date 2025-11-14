document.getElementById('cv-file').addEventListener('change', function(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      document.getElementById('preview').innerHTML = `<img src="${e.target.result}" style="max-width:200px;">`;
    };
    reader.readAsDataURL(file);
  }
});

document.getElementById('upload-form').addEventListener('submit', async function(event) {
  event.preventDefault();
  const formData = new FormData();
  formData.append('cv', document.getElementById('cv-file').files[0]);

  const response = await fetch('http://localhost:3000/upload', { method: 'POST', body: formData });
  const data = await response.json();

  document.getElementById('jobs').innerHTML = `<h3>Gợi Ý Công Việc:</h3><ul>${data.jobs.map(j => `<li>${j}</li>`).join('')}</ul>`;
  document.getElementById('gaps').innerHTML = `<h3>Kỹ Năng Thiếu:</h3><ul>${data.gaps.map(g => `<li>${g}</li>`).join('')}</ul>`;
  document.getElementById('roadmap').innerHTML = `<h3>Hướng Phát Triển:</h3><p>${data.roadmap}</p>`;
  document.getElementById('salary').innerHTML = `<h3>Mức Lương:</h3><p>${data.salary}</p>`;
  document.getElementById('trends').innerHTML = `<h3>Xu Hướng:</h3><p>Kỹ năng: ${data.trends.hotSkills.join(', ')} | Việc làm: ${data.trends.jobTrends.join(', ')}</p>`;
  document.getElementById('results-section').style.display = 'block';
});