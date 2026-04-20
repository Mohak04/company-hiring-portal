import React, { useEffect, useState } from 'react';
import { Table, Button, Space, message, Typography, Tag, Modal, Form, Input, Upload } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined, StopOutlined, UploadOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title } = Typography;

const MyOpportunities = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewVisible, setViewVisible] = useState(false);
  const [currentView, setCurrentView] = useState(null);

  const [editVisible, setEditVisible] = useState(false);
  const [currentEdit, setCurrentEdit] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [form] = Form.useForm();

  const fetchData = async () => {
    try {
      const res = await api.get('/opportunities');
      setData(res.data);
    } catch (err) {
      message.error('Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this opportunity?',
      content: 'If you click yes, this opportunity will be deleted permanently.',
      onOk: async () => {
        try {
          await api.delete(`/opportunities/${id}`);
          message.success('Opportunity deleted');
          fetchData();
        } catch (err) {
          message.error('Failed to delete');
        }
      }
    });
  };

  const handleView = (record) => {
    setCurrentView(record);
    setViewVisible(true);
  };

  const uploadProps = {
    onRemove: (file) => {
      setFileList((prev) => prev.filter(item => item.uid !== file.uid));
    },
    beforeUpload: (file) => {
      setFileList((prev) => [...prev, file]);
      return false; // prevent default upload
    },
    fileList,
    multiple: true,
  };

  const handleEdit = (record) => {
    setCurrentEdit(record);
    const existingFiles = record.files ? record.files.map((f, idx) => ({
      uid: String(-idx - 1),
      name: f.name,
      status: 'done',
      url: `http://localhost:5000${f.url}`,
      originalUrl: f.url
    })) : [];
    setFileList(existingFiles);

    form.setFieldsValue({
      ...record,
      requiredSkills: record.requiredSkills ? record.requiredSkills.join(', ') : '',
      applicationDeadline: record.applicationDeadline ? new Date(record.applicationDeadline).toISOString().split('T')[0] : '',
      package: record.type === 'Internship' ? record.stipend : record.package
    });
    setEditVisible(true);
  };

  const onEditSave = () => {
    form.validateFields().then((values) => {
      Modal.confirm({
        title: 'Save Changes',
        content: 'Are you sure you want to save these details?',
        onOk: async () => {
          try {
            const newFiles = fileList.filter(f => !f.url);
            const existingFiles = fileList.filter(f => f.url).map(f => ({ name: f.name, url: f.originalUrl }));

            let newlyUploadedFiles = [];
            if (newFiles.length > 0) {
              const formData = new FormData();
              newFiles.forEach(f => formData.append('files', f));
              const uploadRes = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
              });
              newlyUploadedFiles = uploadRes.data.files;
            }

            const payload = {
              ...values,
              requiredSkills: values.requiredSkills ? values.requiredSkills.split(',').map(s => s.trim()) : [],
              files: [...existingFiles, ...newlyUploadedFiles]
            };
            if (currentEdit.type === 'Internship') {
              payload.stipend = values.package;
              delete payload.package;
            }
            await api.put(`/opportunities/${currentEdit._id}`, payload);
            message.success('Opportunity updated successfully');
            setEditVisible(false);
            fetchData();
          } catch (err) {
            message.error('Failed to update opportunity');
          }
        }
      });
    }).catch((info) => {
      console.log('Validate Failed:', info);
    });
  };

  const handleWithdraw = (id) => {
    Modal.confirm({
      title: 'Are you sure you want to withdraw this opportunity?',
      content: 'If you click yes, this opportunity will be moved to Withdrawn status.',
      onOk: async () => {
        try {
          await api.put(`/opportunities/${id}/withdraw`);
          message.success('Opportunity withdrawn');
          fetchData();
        } catch (err) {
          message.error('Failed to withdraw');
        }
      }
    });
  };

  const columns = [
    { title: 'Role', dataIndex: 'role', key: 'role' },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <Tag color={type === 'Internship' ? 'blue' : 'green'}>{type}</Tag>
    },
    { title: 'Location', dataIndex: 'location', key: 'location' },
    { title: 'Applications Count', dataIndex: 'applicationsCount', key: 'applicationsCount' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={status === 'Open' ? 'processing' : status === 'Withdrawn' ? 'warning' : 'default'}>{status}</Tag>
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EyeOutlined />} size="small" type="link" onClick={() => handleView(record)}>View</Button>
          <Button icon={<EditOutlined />} size="small" type="link" onClick={() => handleEdit(record)}>Edit</Button>
          <Button icon={<DeleteOutlined />} size="small" type="link" danger onClick={() => handleDelete(record._id)}>Delete</Button>
          {record.status === 'Open' && (
            <Button icon={<StopOutlined />} size="small" type="link" onClick={() => handleWithdraw(record._id)}>Withdraw</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24, color: '#0056b3' }}>My Opportunities</Title>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
      {/* View Modal */}
      <Modal
        title={<Title level={4} style={{ color: '#0056b3', margin: 0 }}>Opportunity Details</Title>}
        open={viewVisible}
        onCancel={() => setViewVisible(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setViewVisible(false)}>Close</Button>
        ]}
      >
        {currentView && (
          <div style={{ lineHeight: '1.8', fontSize: '15px', marginTop: 16 }}>
            <p><strong>Role:</strong> {currentView.role}</p>
            <p><strong>{currentView.type === 'Internship' ? 'Stipend' : 'Package'}:</strong> {currentView.type === 'Internship' ? currentView.stipend : currentView.package}</p>
            <p><strong>Location:</strong> {currentView.location}</p>
            {currentView.type === 'Placement' && <p><strong>Eligibility Criteria:</strong> {currentView.eligibilityCriteria}</p>}
            {currentView.type === 'Internship' && <p><strong>Duration:</strong> {currentView.duration}</p>}
            <p><strong>Required Skills:</strong> {currentView.requiredSkills ? currentView.requiredSkills.join(', ') : 'None'}</p>
            <p><strong>Job Description:</strong> {currentView.description}</p>
            <p><strong>Application Deadline:</strong> {currentView.applicationDeadline ? new Date(currentView.applicationDeadline).toLocaleDateString() : 'N/A'}</p>
            {currentView.files && currentView.files.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <strong>Attachments:</strong>
                <ul style={{ paddingLeft: 20 }}>
                  {currentView.files.map((f, i) => (
                    <li key={i}><a href={`http://localhost:5000${f.url}`} target="_blank" rel="noopener noreferrer">{f.name}</a></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        title={<Title level={4} style={{ color: '#0056b3', margin: 0 }}>Edit Opportunity</Title>}
        open={editVisible}
        onCancel={() => setEditVisible(false)}
        onOk={onEditSave}
        okText="Save"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="package" label={currentEdit?.type === 'Internship' ? 'Stipend' : 'Package'} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="location" label="Location" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          {currentEdit?.type === 'Placement' && (
            <Form.Item name="eligibilityCriteria" label="Eligibility Criteria" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          )}
          {currentEdit?.type === 'Internship' && (
            <Form.Item name="duration" label="Duration" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          )}
          <Form.Item name="requiredSkills" label="Required Skills (comma separated)" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Job Description" rules={[{ required: true }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="applicationDeadline" label="Application Deadline" rules={[{ required: true }]}>
            <Input type="date" min={new Date().toISOString().split('T')[0]} />
          </Form.Item>
          <Form.Item label="Attachments">
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />}>Upload Files</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MyOpportunities;
