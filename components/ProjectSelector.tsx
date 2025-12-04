'use client';

import React, { useState, useEffect } from 'react';

interface Project {
  id: string;
  project_name: string;
  description?: string;
  project_type: string;
  status: string;
  created_at: string;
}

interface ProjectSelectorProps {
  projectType: 'copywriting' | 'tts' | 'digital-human' | 'editing' | 'publishing';
  selectedProject?: Project | null;
  onProjectSelect: (project: Project | null) => void;
  onProjectCreate?: (project: Project) => void;
  className?: string;
}

const ProjectSelector: React.FC<ProjectSelectorProps> = ({
  projectType,
  selectedProject,
  onProjectSelect,
  onProjectCreate,
  className = ''
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // 加载项目列表
  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/projects?type=${projectType}&limit=50`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data && Array.isArray(data.data.projects)) {
          // 过滤掉无效的项目对象
          const validProjects = data.data.projects.filter((project: any) => 
            project && 
            typeof project === 'object' && 
            project.id && 
            project.project_name
          );
          setProjects(validProjects);
        } else {
          setProjects([]);
        }
      } else {
        console.error('获取项目列表失败:', response.status, response.statusText);
        setProjects([]);
      }
    } catch (error) {
      console.error('加载项目列表失败:', error);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 创建新项目
  const createProject = async () => {
    if (!newProjectName.trim()) return;
    
    setIsCreating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          project_name: newProjectName,
          project_type: projectType,
          project_data: {
            description: newProjectDescription
          }
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const newProject = data.project;
          setProjects(prev => [newProject, ...prev]);
          onProjectSelect(newProject);
          if (onProjectCreate) {
            onProjectCreate(newProject);
          }
          setShowCreateModal(false);
          setNewProjectName('');
          setNewProjectDescription('');
        }
      }
    } catch (error) {
      console.error('创建项目失败:', error);
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [projectType]);

  const getProjectTypeLabel = (type: string) => {
    const labels = {
      'copywriting': '文案生成',
      'tts': '语音合成',
      'digital-human': '数字人生成',
      'editing': '智能剪辑',
      'publishing': '多平台发布'
    };
    return labels[type as keyof typeof labels] || type;
  };

  return (
    <div className={`bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 p-6 shadow-lg ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <i className="ri-folder-line mr-2 text-blue-600"></i>
          项目管理
        </h3>
        <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
          {getProjectTypeLabel(projectType)}
        </span>
      </div>

      <div className="space-y-4">
        {/* 项目选择器 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择项目
          </label>
          <div className="flex space-x-2">
            <select
              value={selectedProject?.id || ''}
              onChange={(e) => {
                const projectId = e.target.value;
                const project = projects.find(p => p.id === projectId) || null;
                onProjectSelect(project);
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            >
              <option value="">选择现有项目或创建新项目</option>
              {projects.filter(project => project && project.id).map((project) => (
                <option key={project.id} value={project.id}>
                  {project.project_name} ({new Date(project.created_at).toLocaleDateString()})
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1 whitespace-nowrap"
            >
              <i className="ri-add-line"></i>
              <span>新建</span>
            </button>
          </div>
        </div>

        {/* 选中项目信息 */}
        {selectedProject && (
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">{selectedProject.project_name}</h4>
                {selectedProject.description && (
                  <p className="text-sm text-gray-600 mb-2">{selectedProject.description}</p>
                )}
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <span>创建时间: {new Date(selectedProject.created_at).toLocaleString()}</span>
                  <span className={`px-2 py-1 rounded-full ${
                    selectedProject.status === 'completed' ? 'bg-green-100 text-green-700' :
                    selectedProject.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedProject.status === 'completed' ? '已完成' :
                     selectedProject.status === 'processing' ? '进行中' : '草稿'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => onProjectSelect(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 创建项目模态框 */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">创建新项目</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  项目名称 *
                </label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="输入项目名称"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  项目描述
                </label>
                <textarea
                  value={newProjectDescription}
                  onChange={(e) => setNewProjectDescription(e.target.value)}
                  placeholder="输入项目描述（可选）"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={createProject}
                  disabled={!newProjectName.trim() || isCreating}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? '创建中...' : '创建项目'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectSelector;