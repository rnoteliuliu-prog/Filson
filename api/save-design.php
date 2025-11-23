<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

$raw = file_get_contents('php://input');
if (!$raw) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Không có dữ liệu gửi lên.']);
    exit;
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'JSON không hợp lệ.']);
    exit;
}

$dir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
if (!is_dir($dir)) {
    mkdir($dir, 0775, true);
}
$timestamp = date('Ymd-His');
$random = substr(md5(uniqid('', true)), 0, 6);
$filename = "design-{$timestamp}-{$random}.json";
$filepath = $dir . DIRECTORY_SEPARATOR . $filename;

file_put_contents($filepath, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo json_encode(['success' => true, 'message' => 'Đã lưu thiết kế thành công. File: ' . $filename, 'file' => $filename]);