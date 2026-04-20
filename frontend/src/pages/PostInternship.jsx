import React, { useState, useContext } from 'react';
import { Form, Input, DatePicker, Select, Button, message, Typography, Card, Upload } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const { Title } = Typography;

const PostInternship = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);

  const uploadProps = {
    onRemove: (file) => {
      setFileList((prev) => prev.filter(item => item.uid !== file.uid));
    },
    beforeUpload: (file) => {
      setFileList((prev) => [...prev, file]);
      return false; // prevent default auto-upload behavior
    },
    fileList,
    multiple: true,
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      let uploadedFiles = [];
      if (fileList.length > 0) {
        const formData = new FormData();
        fileList.forEach(file => {
          formData.append('files', file);
        });
        const uploadRes = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        uploadedFiles = uploadRes.data.files;
      }

      const payload = {
        ...values,
        companyName: user.name,
        type: 'Internship',
        requiredSkills: values.requiredSkills.split(',').map(s => s.trim()),
        files: uploadedFiles,
      };
      await api.post('/opportunities', payload);
      message.success('Internship posted successfully');
      navigate('/my-opportunities');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to post internship');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 800, margin: '0 auto', padding: '24px' }}>
      <Title level={3} style={{ color: '#0056b3', marginBottom: 24 }}>Post an Internship</Title>
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item name="role" label="Role" rules={[{ required: true }]}>
          <Input placeholder="e.g., Software Development Intern" />
        </Form.Item>
        <Form.Item name="stipend" label="Stipend" rules={[{ required: true }]}>
          <Input placeholder="e.g., ₹80,000 per month" />
        </Form.Item>
        <Form.Item name="location" label="Location" rules={[{ required: true }]}>
          <Input placeholder="e.g., Bangalore" />
        </Form.Item>
        <Form.Item name="duration" label="Duration" rules={[{ required: true }]}>
          <Input placeholder="e.g., 2 Months" />
        </Form.Item>
        <Form.Item name="requiredSkills" label="Required Skills (comma separated)" rules={[{ required: true }]}>
          <Input placeholder="e.g., DSA, React, Node.js" />
        </Form.Item>
        <Form.Item name="description" label="Description" rules={[{ required: true }]}>
          <Input.TextArea rows={4} placeholder="Describe the internship role..." />
        </Form.Item>
        <Form.Item name="applicationDeadline" label="Application Deadline" rules={[{ required: true }]}>
          <DatePicker 
            style={{ width: '100%' }} 
            disabledDate={(current) => current && current.valueOf() < new Date().setHours(0, 0, 0, 0)}
          />
        </Form.Item>
        <Form.Item label="Attachments">
          <Upload {...uploadProps}>
            <Button icon={<UploadOutlined />}>Select Files</Button>
          </Upload>
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} style={{ background: '#0056b3', width: '100%' }}>
            Post Internship
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default PostInternship;
