/**
 * 输入验证和安全清理系统
 */

import { useState, useCallback } from 'react';

// 验证规则类型定义
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  email?: boolean;
  url?: boolean;
  phone?: boolean;
  number?: boolean;
  positive?: boolean;
  integer?: boolean;
  custom?: (value: any) => string | null;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// 输入验证工具类
export class Validator {
  // 必填验证
  static required(value: any): string | null {
    if (value === null || value === undefined || value === '') {
      return '此字段为必填项';
    }
    return null;
  }

  // 最小长度验证
  static minLength(value: string, min: number): string | null {
    if (value && value.length < min) {
      return `最少需要${min}个字符`;
    }
    return null;
  }

  // 最大长度验证
  static maxLength(value: string, max: number): string | null {
    if (value && value.length > max) {
      return `最多允许${max}个字符`;
    }
    return null;
  }

  // 正则表达式验证
  static pattern(value: string, regex: RegExp, message?: string): string | null {
    if (value && !regex.test(value)) {
      return message || '格式不正确';
    }
    return null;
  }

  // 邮箱验证
  static email(value: string): string | null {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return this.pattern(value, emailRegex, '请输入有效的邮箱地址');
  }

  // URL验证
  static url(value: string): string | null {
    try {
      if (value) {
        new URL(value);
        return null;
      }
    } catch {
      return '请输入有效的URL地址';
    }
    return null;
  }

  // 手机号验证（中国）
  static phone(value: string): string | null {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return this.pattern(value, phoneRegex, '请输入有效的手机号码');
  }

  // 数字验证
  static number(value: any): string | null {
    if (value !== null && value !== undefined && value !== '') {
      if (isNaN(Number(value))) {
        return '请输入有效的数字';
      }
    }
    return null;
  }

  // 正数验证
  static positive(value: any): string | null {
    const num = Number(value);
    if (value !== null && value !== undefined && value !== '') {
      if (isNaN(num) || num <= 0) {
        return '请输入正数';
      }
    }
    return null;
  }

  // 整数验证
  static integer(value: any): string | null {
    const num = Number(value);
    if (value !== null && value !== undefined && value !== '') {
      if (isNaN(num) || !Number.isInteger(num)) {
        return '请输入整数';
      }
    }
    return null;
  }

  // 综合验证
  static validate(value: any, rules: ValidationRule): ValidationResult {
    const errors: string[] = [];

    // 必填验证
    if (rules.required) {
      const error = this.required(value);
      if (error) errors.push(error);
    }

    // 如果值为空且不是必填，跳过其他验证
    if (!value && !rules.required) {
      return { isValid: true, errors: [] };
    }

    // 长度验证
    if (typeof value === 'string') {
      if (rules.minLength) {
        const error = this.minLength(value, rules.minLength);
        if (error) errors.push(error);
      }

      if (rules.maxLength) {
        const error = this.maxLength(value, rules.maxLength);
        if (error) errors.push(error);
      }
    }

    // 格式验证
    if (rules.pattern) {
      const error = this.pattern(value, rules.pattern);
      if (error) errors.push(error);
    }

    // 类型验证
    if (rules.email) {
      const error = this.email(value);
      if (error) errors.push(error);
    }

    if (rules.url) {
      const error = this.url(value);
      if (error) errors.push(error);
    }

    if (rules.phone) {
      const error = this.phone(value);
      if (error) errors.push(error);
    }

    if (rules.number) {
      const error = this.number(value);
      if (error) errors.push(error);
    }

    if (rules.positive) {
      const error = this.positive(value);
      if (error) errors.push(error);
    }

    if (rules.integer) {
      const error = this.integer(value);
      if (error) errors.push(error);
    }

    // 自定义验证
    if (rules.custom) {
      const error = rules.custom(value);
      if (error) errors.push(error);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

// 安全清理工具类
export class Sanitizer {
  // HTML标签清理
  static stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '');
  }

  // 脚本注入清理
  static removeScripts(input: string): string {
    return input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  }

  // XSS防护
  static escapeHtml(input: string): string {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  }

  // SQL注入防护（基础版）
  static escapeSql(input: string): string {
    return input.replace(/['"\\]/g, (match) => {
      switch (match) {
        case "'": return "\\'";
        case '"': return '\\"';
        case '\\': return '\\\\';
        default: return match;
      }
    });
  }

  // 文件名安全清理
  static sanitizeFileName(fileName: string): string {
    return fileName
      .replace(/[<>:"/\\|?*]/g, '_') // 替换非法字符
      .replace(/\s+/g, '_') // 替换空格
      .replace(/_{2,}/g, '_') // 合并多个下划线
      .toLowerCase();
  }

  // 通用输入清理
  static clean(input: any): string {
    if (typeof input !== 'string') {
      return String(input || '');
    }

    return this.escapeHtml(input.trim());
  }

  // 数字清理
  static cleanNumber(input: any): number | null {
    const num = Number(input);
    return isNaN(num) ? null : num;
  }

  // 邮箱清理
  static cleanEmail(input: string): string {
    return input.toLowerCase().trim();
  }

  // URL清理
  static cleanUrl(input: string): string {
    try {
      const url = new URL(input.trim());
      return url.toString();
    } catch {
      return '';
    }
  }
}

// 表单验证Hook
export const useFormValidation = <T extends Record<string, any>>(
  initialValues: T,
  validationRules: Record<keyof T, ValidationRule>
) => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isValid, setIsValid] = useState(false);

  // 验证单个字段
  const validateField = useCallback((name: keyof T, value: any) => {
    const rule = validationRules[name];
    if (!rule) return null;

    const result = Validator.validate(value, rule);
    return result.isValid ? null : result.errors[0];
  }, [validationRules]);

  // 验证所有字段
  const validateAll = useCallback(() => {
    const newErrors: Partial<Record<keyof T, string>> = {};
    let valid = true;

    Object.keys(validationRules).forEach(key => {
      const error = validateField(key as keyof T, values[key as keyof T]);
      if (error) {
        newErrors[key as keyof T] = error;
        valid = false;
      }
    });

    setErrors(newErrors);
    setIsValid(valid);
    return valid;
  }, [values, validationRules, validateField]);

  // 更新字段值
  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // 如果字段已经被触碰过，立即验证
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error || '' }));
    }
  }, [touched, validateField]);

  // 标记字段为已触碰
  const setFieldTouched = useCallback((name: keyof T) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // 触碰后立即验证
    const error = validateField(name, values[name]);
    setErrors(prev => ({ ...prev, [name]: error || '' }));
  }, [values, validateField]);

  // 重置表单
  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsValid(false);
  }, [initialValues]);

  // 获取清理后的值
  const getCleanValues = useCallback((): T => {
    const cleaned: any = {};
    Object.keys(values).forEach(key => {
      cleaned[key] = Sanitizer.clean(values[key as keyof T]);
    });
    return cleaned;
  }, [values]);

  return {
    values,
    errors,
    touched,
    isValid,
    setFieldValue,
    setFieldTouched,
    validateAll,
    resetForm,
    getCleanValues
  };
};

// 预定义的验证规则
export const commonRules = {
  required: { required: true },
  email: { required: true, email: true },
  phone: { required: true, phone: true },
  password: {
    required: true,
    minLength: 8,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
    custom: (value: string) => {
      if (!/(?=.*[a-z])/.test(value)) return '密码必须包含小写字母';
      if (!/(?=.*[A-Z])/.test(value)) return '密码必须包含大写字母';
      if (!/(?=.*\d)/.test(value)) return '密码必须包含数字';
      return null;
    }
  },
  username: {
    required: true,
    minLength: 3,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9_]+$/,
    custom: (value: string) => {
      if (!/^[a-zA-Z]/.test(value)) return '用户名必须以字母开头';
      return null;
    }
  },
  title: {
    required: true,
    minLength: 1,
    maxLength: 100
  },
  description: {
    required: false,
    maxLength: 1000
  }
};