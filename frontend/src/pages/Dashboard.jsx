import React, { useEffect, useState } from 'react';
import { Row, Col, Card, List, Spin, Typography, Modal, Button, Tag } from 'antd';
import { useNavigate } from 'react-router-dom';
import {
  FileTextOutlined,
  SolutionOutlined,
  TrophyOutlined,
  TeamOutlined,
  UsergroupAddOutlined
} from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard');
        setData(response.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleOpenActivity = async (activity) => {
    setSelectedActivity(activity);
    if (!activity.read) {
      setData((prev) => ({
        ...prev,
        recentActivities: prev.recentActivities.map((a) =>
          a._id === activity._id ? { ...a, read: true } : a
        )
      }));
      setSelectedActivity((prev) => ({ ...prev, read: true }));
      try {
        await api.put(`/notifications/${activity._id}/read`);
      } catch (err) {
        console.error('Failed to mark notification as read', err);
      }
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: 100 }}><Spin size="large" /></div>;

  const stats = data?.stats || {};
  const activities = data?.recentActivities || [];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24, color: '#0056b3' }}>Dashboard Overview</Title>
      <Row gutter={[16, 16]}>
        <Col span={8}>
          <Card className="stat-card" style={{ borderLeft: '4px solid #0056b3', cursor: 'pointer' }} onClick={() => navigate('/my-opportunities')}>
            <FileTextOutlined style={{ fontSize: 24, color: '#0056b3' }} />
            <div className="stat-title">Total Opportunities Posted</div>
            <div className="stat-value">{stats.totalOpportunities || 0}</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card className="stat-card" style={{ borderLeft: '4px solid #17a2b8', cursor: 'pointer' }} onClick={() => navigate('/my-opportunities')}>
            <SolutionOutlined style={{ fontSize: 24, color: '#17a2b8' }} />
            <div className="stat-title">Total Internships Posted</div>
            <div className="stat-value" style={{ color: '#17a2b8' }}>{stats.totalInternships || 0}</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card className="stat-card" style={{ borderLeft: '4px solid #28a745', cursor: 'pointer' }} onClick={() => navigate('/my-opportunities')}>
            <TrophyOutlined style={{ fontSize: 24, color: '#28a745' }} />
            <div className="stat-title">Total Placements Posted</div>
            <div className="stat-value" style={{ color: '#28a745' }}>{stats.totalPlacements || 0}</div>
          </Card>
        </Col>
        <Col span={12}>
          <Card className="stat-card" style={{ borderLeft: '4px solid #f39c12', cursor: 'pointer' }} onClick={() => navigate('/applications')}>
            <TeamOutlined style={{ fontSize: 24, color: '#f39c12' }} />
            <div className="stat-title">Total Applications Received</div>
            <div className="stat-value" style={{ color: '#f39c12' }}>{stats.totalApplications || 0}</div>
          </Card>
        </Col>
        <Col span={12}>
          <Card className="stat-card" style={{ borderLeft: '4px solid #e74c3c', cursor: 'pointer' }} onClick={() => navigate('/shortlisted')}>
            <UsergroupAddOutlined style={{ fontSize: 24, color: '#e74c3c' }} />
            <div className="stat-title">Total Shortlisted Students</div>
            <div className="stat-value" style={{ color: '#e74c3c' }}>{stats.totalShortlisted || 0}</div>
          </Card>
        </Col>
      </Row>

      <div style={{ marginTop: 40 }}>
        <Title level={4}>Recent Activities</Title>
        <List
          itemLayout="horizontal"
          dataSource={activities}
          renderItem={item => (
            <List.Item 
              style={{ cursor: 'pointer' }}
              onClick={() => handleOpenActivity(item)}
            >
              <List.Item.Meta
                avatar={<BellOutlined style={{ fontSize: '20px', color: !item.read ? '#1890ff' : '#8c8c8c' }} />}
                title={<span style={{ fontWeight: !item.read ? 600 : 400, color: !item.read ? '#000' : '#595959' }}>{item.message}</span>}
                description={new Date(item.createdAt).toLocaleString()}
              />
              {!item.read && <Tag color="processing">New</Tag>}
            </List.Item>
          )}
        />
      </div>

      <Modal
        title={<Title level={4} style={{ color: '#0056b3', margin: 0 }}>Activity Details</Title>}
        open={!!selectedActivity}
        onCancel={() => setSelectedActivity(null)}
        footer={[
          <Button key="close" type="primary" onClick={() => setSelectedActivity(null)}>
            Close
          </Button>
        ]}
      >
        {selectedActivity && (
          <div style={{ marginTop: 16 }}>
            <p><strong>Message:</strong></p>
            <p style={{ fontSize: '15px', background: '#f5f5f5', padding: '12px', borderRadius: '8px' }}>
              {selectedActivity.message}
            </p>
            <p style={{ marginTop: 16 }}><strong>Date & Time:</strong> {new Date(selectedActivity.createdAt).toLocaleString()}</p>
            <p><strong>Status:</strong> {selectedActivity.read ? <Tag color="green">Read</Tag> : <Tag color="orange">Unread</Tag>}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

// Simple stub for missing icon above
import { BellOutlined } from '@ant-design/icons';

export default Dashboard;
