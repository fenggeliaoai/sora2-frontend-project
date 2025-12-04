#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import sys
import codecs

# 对于Windows系统，设置控制台编码
if sys.platform.startswith('win'):
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer)
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer)

"""
多聊页面图片下载脚本
下载指定范围的图片到本地文件夹
"""

import requests
import os
import time
from pathlib import Path

def download_images():
    """下载多聊页面的图片"""
    
    # 配置参数
    base_url = "https://opennana.com/awesome-prompt-gallery/images"
    target_folder = "public/image"
    
    # 图片编号范围：从 705 递减到 300
    start_id = 705
    end_id = 300
    
    # 创建目标文件夹
    os.makedirs(target_folder, exist_ok=True)
    print(f"目标文件夹: {os.path.abspath(target_folder)}")
    
    # 设置请求头，模拟浏览器访问
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
    }
    
    # 统计信息
    total_images = start_id - end_id + 1
    success_count = 0
    failed_count = 0
    skipped_count = 0
    
    print(f"开始下载图片: {total_images} 张 (从 {start_id} 到 {end_id})")
    print("=" * 60)
    
    for image_id in range(start_id, end_id - 1, -1):
        # 构建图片URL
        image_url = f"{base_url}/{image_id}.jpeg"
        local_filename = os.path.join(target_folder, f"{image_id}.jpeg")
        
        # 检查文件是否已存在
        if os.path.exists(local_filename):
            file_size = os.path.getsize(local_filename)
            print(f"[OK] {image_id:3d}.jpeg - 已存在 ({file_size} bytes) - 跳过")
            skipped_count += 1
            continue
        
        print(f"[DOWN] {image_id:3d}.jpeg - 下载中...", end="", flush=True)
        
        try:
            # 发送请求
            response = requests.get(image_url, headers=headers, timeout=30, stream=True)
            response.raise_for_status()
            
            # 检查响应内容类型
            content_type = response.headers.get('content-type', '')
            if not content_type.startswith('image/'):
                print(f"[ERROR] 非图片内容 ({content_type})")
                failed_count += 1
                continue
            
            # 保存图片
            total_size = int(response.headers.get('content-length', 0))
            downloaded_size = 0
            
            with open(local_filename, 'wb') as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:  # 过滤掉保持连接的新块
                        f.write(chunk)
                        downloaded_size += len(chunk)
            
            # 验证下载
            if os.path.exists(local_filename) and os.path.getsize(local_filename) > 0:
                success_count += 1
                actual_size = os.path.getsize(local_filename)
                print(f"[OK] 完成 ({actual_size} bytes)")
            else:
                print(f"[ERROR] 下载失败")
                failed_count += 1
                
        except requests.exceptions.Timeout:
            print(f"[ERROR] 超时")
            failed_count += 1
        except requests.exceptions.ConnectionError:
            print(f"[ERROR] 连接错误")
            failed_count += 1
        except requests.exceptions.RequestException as e:
            print(f"[ERROR] 请求错误: {e}")
            failed_count += 1
        except Exception as e:
            print(f"[ERROR] 未知错误: {e}")
            failed_count += 1
        except KeyboardInterrupt:
            print(f"\n[WARNING] 用户中断下载")
            break
        
        # 添加短暂延迟，避免请求过于频繁
        time.sleep(0.1)
    
    # 打印统计信息
    print("=" * 60)
    print(f"下载完成!")
    print(f"总数量: {total_images}")
    print(f"成功下载: {success_count}")
    print(f"已存在跳过: {skipped_count}")
    print(f"下载失败: {failed_count}")
    print(f"成功率: {(success_count / total_images * 100):.1f}%")
    
    # 检查文件夹中的实际文件数量
    try:
        actual_files = len([f for f in os.listdir(target_folder) if f.endswith('.jpeg')])
        print(f"[INFO] 实际文件数量: {actual_files}")
    except Exception as e:
        print(f"[ERROR] 无法统计文件数量: {e}")
    
    return success_count > 0

def generate_image_list_json():
    """生成图片列表JSON文件，方便前端使用"""
    
    target_folder = "public/image"
    json_file = os.path.join(target_folder, "image_list.json")
    
    if not os.path.exists(target_folder):
        print(f"[ERROR] 文件夹不存在: {target_folder}")
        return
    
    # 获取所有图片文件
    image_files = []
    
    try:
        for filename in sorted(os.listdir(target_folder)):
            if filename.endswith('.jpeg'):
                # 提取ID
                image_id = int(filename.split('.')[0])
                image_path = f"/image/{filename}"
                
                # 获取文件信息
                file_path = os.path.join(target_folder, filename)
                file_size = os.path.getsize(file_path)
                
                image_files.append({
                    "id": image_id,
                    "path": image_path,
                    "size": file_size,
                    "filename": filename
                })
        
        # 按ID排序
        image_files.sort(key=lambda x: x['id'], reverse=True)
        
        # 生成JSON文件
        with open(json_file, 'w', encoding='utf-8') as f:
            import json
            json.dump({
                "total": len(image_files),
                "max_id": max([f['id'] for f in image_files]) if image_files else 0,
                "min_id": min([f['id'] for f in image_files]) if image_files else 0,
                "images": image_files,
                "generated_at": time.strftime("%Y-%m-%d %H:%M:%S")
            }, f, indent=2, ensure_ascii=False)
        
        print(f"[OK] 图片列表已生成: {json_file}")
        print(f"   包含 {len(image_files)} 张图片")
        print(f"   ID范围: {image_files[-1]['id'] if image_files else 'N/A'} - {image_files[0]['id'] if image_files else 'N/A'}")
        
    except Exception as e:
        print(f"[ERROR] 生成图片列表失败: {e}")

if __name__ == "__main__":
    try:
        print("[SYSTEM] 多聊页面图片下载器")
        print("=" * 60)
        
        # 下载图片
        download_result = download_images()
        
        if download_result:
            print()
            # 生成图片列表
            generate_image_list_json()
            
            print()
            print("[INFO] 使用说明:")
            print("   1. 图片已保存到: public/image/")
            print("   2. 在前端代码中可以直接使用: /image/705.jpeg")
            print("   3. 图片列表文件: public/image/image_list.json")
            print()
            print("[INFO] 前端集成示例:")
            print("   ```typescript")
            print("   const getImageUrl = (id: number) => `/image/${id}.jpeg`;")
            print("   ```")
        
    except KeyboardInterrupt:
        print("\n[WARNING] 下载被用户中断")
    except Exception as e:
        print(f"[ERROR] 程序出错: {e}")
        import traceback
        traceback.print_exc()