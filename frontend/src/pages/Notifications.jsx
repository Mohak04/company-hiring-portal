import React, { useEffect, useState } from 'react';
import { List, Typography, Spin, Tag, Modal, Button, message } from 'antd';
import { BellOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;
const { confirm } = Modal;

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNotification = async (notification) => {
    setSelectedNotification(notification);
    setIsModalVisible(true);
    
    if (!notification.read) {
      // Optimistically update the ui first to ensure instantaneous response
      setNotifications((prev) =>
        prev.map((n) => (n._id === notification._id ? { ...n, read: true } : n))
      );
      try {
        await api.put(`/notifications/${notification._id}/read`);
      } catch (err) {
        console.error('Failed to mark notification as read', err);
      }
    }
  };

  const showDeleteConfirm = (id, e) => {
    if (e) e.stopPropagation();
    confirm({
      title: 'Are you sure you want to delete this notification?',
      icon: <ExclamationCircleOutlined />,
      content: 'This action cannot be undone.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk() {
        handleDeleteNotification(id);
      },
    });
  };

  const handleDeleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      message.success('Notification deleted');
      if (selectedNotification && selectedNotification._id === id) {
        setIsModalVisible(false);
      }
    } catch (err) {
      console.error('Failed to delete notification', err);
      message.error('Failed to delete notification');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: 100 }}><Spin size="large" /></div>;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24, color: '#0056b3' }}>Notifications</Title>
      <List
        className="demo-loadmore-list"
        itemLayout="horizontal"
        dataSource={notifications}
        renderItem={(item) => (
          <List.Item
            onClick={() => handleOpenNotification(item)}
            actions={[
              <Button type="text" danger icon={<DeleteOutlined />} onClick={(e) => showDeleteConfirm(item._id, e)}>Delete</Button>
            ]}
            style={{ 
              backgroundColor: '#fff', 
              padding: '16px', 
              borderRadius: '8px', 
              marginBottom: '8px', 
              borderLeft: !item.read ? '4px solid #1890ff' : '4px solid #d9d9d9', 
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            <List.Item.Meta
              avatar={<BellOutlined style={{ fontSize: 24, color: !item.read ? '#1890ff' : '#8c8c8c' }} />}
              title={<span style={{ fontSize: '16px', fontWeight: !item.read ? 600 : 400, color: !item.read ? '#000' : '#595959' }}>{item.message}</span>}
              description={new Date(item.createdAt).toLocaleString()}
            />
            {!item.read && <Tag color="processing">New</Tag>}
          </List.Item>
        )}
      />

      <Modal
        title="Notification Details"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="delete" danger icon={<DeleteOutlined />} onClick={() => showDeleteConfirm(selectedNotification?._id)}>
            Delete
          </Button>,
          <Button key="close" type="primary" onClick={() => setIsModalVisible(false)}>
            Close
          </Button>,
        ]}
      >
        {selectedNotification && (
          <div style={{ padding: '20px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
              <BellOutlined style={{ fontSize: 24, color: '#1890ff', marginRight: 12 }} />
              <Text type="secondary">{new Date(selectedNotification.createdAt).toLocaleString()}</Text>
            </div>
            <Typography.Paragraph style={{ fontSize: '16px' }}>
              {selectedNotification.message}
            </Typography.Paragraph>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Notifications;
