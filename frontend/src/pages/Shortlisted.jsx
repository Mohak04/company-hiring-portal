import React, { useEffect, useState } from 'react';
import { Table, Button, Typography, Tag, Modal, message, Descriptions, Progress, Space } from 'antd';
import { DownloadOutlined, ExclamationCircleOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;
const { confirm } = Modal;

const Shortlisted = () => {
  const [data, setData] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, oppRes] = await Promise.all([
          api.get('/applications', { params: { status: 'Shortlisted' } }),
          api.get('/opportunities')
        ]);
        setData(appRes.data);
        setOpportunities(oppRes.data);
      } catch (err) {
        console.error('Failed to load data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const showRejectConfirm = (id) => {
    confirm({
      title: 'Are you sure you want to reject this student?',
      icon: <ExclamationCircleOutlined />,
      content: 'This will change their application status to Rejected.',
      okText: 'Yes, Reject',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk() {
        handleRejectStudent(id);
      },
    });
  };

  const handleRejectStudent = async (id) => {
    try {
      await api.put(`/applications/${id}/status`, { status: 'Rejected' });
      setData((prev) =>
        prev.map((app) => (app._id === id ? { ...app, status: 'Rejected' } : app))
      );
      if (selectedApplication && selectedApplication._id === id) {
        setSelectedApplication((prev) => ({ ...prev, status: 'Rejected' }));
      }
      message.success('Student application rejected.');
      setIsModalVisible(false);
    } catch (err) {
      console.error('Failed to reject student', err);
      message.error('Failed to reject student');
    }
  };

  const handleRowClick = (record) => {
    setSelectedApplication(record);
    setIsModalVisible(true);
  };

  const oppColumns = [
    { title: 'Role', dataIndex: 'role', key: 'role' },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <Tag color={type === 'Internship' ? 'blue' : 'green'}>{type}</Tag>
    },
    { title: 'Location', dataIndex: 'location', key: 'location' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const shortlistCount = data.filter(app => app.opportunityId?._id === record._id).length;
        return (
          <Space>
            <Tag color="geekblue">{shortlistCount} Shortlisted</Tag>
            <Button type="primary" size="small" onClick={() => setSelectedOpp(record)}>
              View Students
            </Button>
          </Space>
        );
      }
    }
  ];


  const columns = [
    { title: 'Student Name', dataIndex: ['studentId', 'name'], key: 'name' },
    { title: 'Branch', dataIndex: ['studentId', 'branch'], key: 'branch' },
    { title: 'Role Applied', dataIndex: ['opportunityId', 'role'], key: 'role' },
    {
      title: 'Resume',
      key: 'resume',
      render: (_, record) => (
        <Button
          type="link"
          icon={<DownloadOutlined />}
          href={record.studentId.resumeUrl}
          target="_blank"
        >
          Download
        </Button>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        record.status === 'Rejected' ? <Tag color="error">Rejected</Tag> : <Tag color="success">Offer Pending</Tag>
      )
    }
  ];

  return (
    <div>
      {selectedOpp ? (
        <div>
          <Button icon={<ArrowLeftOutlined />} onClick={() => setSelectedOpp(null)} style={{ marginBottom: 16 }}>
            Back to Opportunities
          </Button>
          <Title level={3} style={{ marginBottom: 24, color: '#0056b3' }}>Shortlisted Students for {selectedOpp.role}</Title>
          <Table
            columns={columns}
            dataSource={data.filter(app => app.opportunityId && app.opportunityId._id === selectedOpp._id)}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 10 }}
            onRow={(record) => ({
              onClick: () => handleRowClick(record),
              style: { cursor: 'pointer' }
            })}
          />
        </div>
      ) : (
        <div>
          <Title level={3} style={{ marginBottom: 24, color: '#0056b3' }}>Review Shortlisted Students</Title>
          <Table
            columns={oppColumns}
            dataSource={opportunities}
            rowKey="_id"
            loading={loading}
          />
        </div>
      )}

      <Modal
        title="Student Profile"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="download" type="primary" icon={<DownloadOutlined />} href={selectedApplication?.studentId?.resumeUrl} target="_blank">
            Download Resume
          </Button>,
          selectedApplication?.status !== 'Rejected' && (
            <Button key="reject" danger onClick={(e) => { e.stopPropagation(); showRejectConfirm(selectedApplication._id); }}>
              Reject
            </Button>
          ),
          <Button key="close" onClick={() => setIsModalVisible(false)}>
            Close
          </Button>
        ]}
      >
        {selectedApplication && selectedApplication.studentId && (
          <div>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Name">{selectedApplication.studentId.name}</Descriptions.Item>
              <Descriptions.Item label="College">{selectedApplication.studentId.college}</Descriptions.Item>
              <Descriptions.Item label="Branch">{selectedApplication.studentId.branch}</Descriptions.Item>
              <Descriptions.Item label="Year">{selectedApplication.studentId.year}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedApplication.studentId.email}</Descriptions.Item>
              <Descriptions.Item label="Role Applied">{selectedApplication.opportunityId?.role}</Descriptions.Item>
              <Descriptions.Item label="Current Status">{selectedApplication.status === 'Rejected' ? <Tag color="error" style={{ margin: 0 }}>Rejected</Tag> : <Tag color="success" style={{ margin: 0 }}>Shortlisted</Tag>}</Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 16 }}>
              <Text strong>Skills: </Text>
              {selectedApplication.studentId.skills?.length > 0 ? selectedApplication.studentId.skills.map(s => <Tag key={s} color="purple">{s}</Tag>) : <Tag>None</Tag>}
            </div>

            <div style={{ marginTop: 24 }}>
              <Text strong>Roadmap Progress:</Text>
              <div style={{ marginTop: 8 }}>
                <span>DSA Progress</span>
                <Progress percent={selectedApplication.studentId.progress?.dsa ?? 0} size="small" />
              </div>
              <div style={{ marginTop: 8 }}>
                <span>Web Development Progress</span>
                <Progress percent={selectedApplication.studentId.progress?.webDev ?? 0} size="small" />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Shortlisted;
