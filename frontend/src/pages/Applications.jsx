import React, { useEffect, useState } from 'react';
import { Table, Button, Space, message, Typography, Tag, Modal, Progress, Descriptions } from 'antd';
import { EyeOutlined, DownloadOutlined, CheckOutlined, CloseOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;

const Applications = () => {
  const [data, setData] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [studentModalVisible, setStudentModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchData = async () => {
    try {
      const [appRes, oppRes] = await Promise.all([
        api.get('/applications'),
        api.get('/opportunities')
      ]);
      setData(appRes.data);
      setOpportunities(oppRes.data);
    } catch (err) {
      message.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = (appId, status) => {
    Modal.confirm({
      title: `Are you sure you want to ${status === 'Shortlisted' ? 'shortlist' : 'reject'} this student?`,
      content: `If you click yes, the application status will be changed to ${status}.`,
      onOk: async () => {
        try {
          await api.put(`/applications/${appId}/status`, { status });
          message.success(`Status changed to ${status}`);
          fetchData();
        } catch (err) {
          message.error('Failed to update status');
        }
      }
    });
  };

  const handleShowProfile = (student) => {
    setSelectedStudent(student);
    setStudentModalVisible(true);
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
    { title: 'Applications Count', dataIndex: 'applicationsCount', key: 'applicationsCount' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button type="primary" size="small" onClick={() => setSelectedOpp(record)}>
          View Applications
        </Button>
      )
    }
  ];

  const columns = [
    { title: 'Student Name', dataIndex: ['studentId', 'name'], key: 'name' },
    { title: 'Role Applied', dataIndex: ['opportunityId', 'role'], key: 'role' },
    { title: 'Branch', dataIndex: ['studentId', 'branch'], key: 'branch' },
    {
      title: 'Skills',
      dataIndex: ['studentId', 'skills'],
      key: 'skills',
      render: (skills) => (
        <>
          {skills?.map(skill => <Tag key={skill} color="blue">{skill}</Tag>)}
        </>
      )
    },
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
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'Pending' ? 'orange' : status === 'Shortlisted' ? 'success' : 'error'}>
          {status}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="small">
          <Button icon={<EyeOutlined />} size="small" onClick={() => handleShowProfile(record.studentId)}>Profile</Button>
          {record.status === 'Pending' && (
            <>
              <Button icon={<CheckOutlined />} size="small" type="primary" onClick={() => handleStatusChange(record._id, 'Shortlisted')}>Shortlist</Button>
              <Button icon={<CloseOutlined />} size="small" danger onClick={() => handleStatusChange(record._id, 'Rejected')}>Reject</Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      {selectedOpp ? (
        <div>
          <Button icon={<ArrowLeftOutlined />} onClick={() => setSelectedOpp(null)} style={{ marginBottom: 16 }}>
            Back to Opportunities
          </Button>
          <Title level={3} style={{ marginBottom: 24, color: '#0056b3' }}>Applications for {selectedOpp.role}</Title>
          <Table
            columns={columns}
            dataSource={data.filter(app => app.opportunityId && app.opportunityId._id === selectedOpp._id)}
            rowKey="_id"
            loading={loading}
          />
        </div>
      ) : (
        <div>
          <Title level={3} style={{ marginBottom: 24, color: '#0056b3' }}>Select an Opportunity</Title>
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
        open={studentModalVisible}
        onCancel={() => setStudentModalVisible(false)}
        footer={[
          <Button key="download" type="primary" icon={<DownloadOutlined />} href={selectedStudent?.resumeUrl} target="_blank">
            Download Resume
          </Button>,
          <Button key="close" onClick={() => setStudentModalVisible(false)}>
            Close
          </Button>
        ]}
      >
        {selectedStudent && (
          <div>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Name">{selectedStudent.name}</Descriptions.Item>
              <Descriptions.Item label="College">{selectedStudent.college}</Descriptions.Item>
              <Descriptions.Item label="Branch">{selectedStudent.branch}</Descriptions.Item>
              <Descriptions.Item label="Year">{selectedStudent.year}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedStudent.email}</Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 16 }}>
              <Text strong>Skills: </Text>
              {selectedStudent.skills?.map(s => <Tag key={s} color="purple">{s}</Tag>)}
            </div>

            <div style={{ marginTop: 24 }}>
              <Text strong>Roadmap Progress:</Text>
              <div style={{ marginTop: 8 }}>
                <span>DSA Progress</span>
                <Progress percent={selectedStudent.progress?.dsa} size="small" />
              </div>
              <div style={{ marginTop: 8 }}>
                <span>Web Development Progress</span>
                <Progress percent={selectedStudent.progress?.webDev} size="small" />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Applications;
