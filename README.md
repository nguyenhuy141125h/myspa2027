# Myspa 2027

Giao diện website Myspa dạng HTML, CSS và JavaScript tĩnh. `index.html` nằm ở gốc repository để có thể xuất bản bằng GitHub Pages.

## Xem trên máy

Từ thư mục này, chạy:

```powershell
python -m http.server 8000
```

Mở `http://localhost:8000/` trong trình duyệt.

Mỗi lần push lên nhánh `main`, workflow trong `.github/workflows/pages.yml` sẽ triển khai bản mới lên GitHub Pages sau khi Pages được bật cho repository.
