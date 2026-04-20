import React, { useContext } from 'react';
import { Layout, Menu, Button } from 'antd';
import { 
  DashboardOutlined, 
  FileAddOutlined, 
  UnorderedListOutlined, 
  TeamOutlined, 
  CheckCircleOutlined, 
  BankOutlined, 
  BellOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const { Header, Sider, Content } = Layout;

const AppLayout = () => {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/post-internship', icon: <FileAddOutlined />, label: 'Post Internship' },
    { key: '/post-placement', icon: <FileAddOutlined />, label: 'Post Placement' },
    { key: '/my-opportunities', icon: <UnorderedListOutlined />, label: 'My Opportunities' },
    { key: '/applications', icon: <TeamOutlined />, label: 'Applications' },
    { key: '/shortlisted', icon: <CheckCircleOutlined />, label: 'Shortlisted' },
    { key: '/profile', icon: <BankOutlined />, label: 'Company Profile' },
    { key: '/notifications', icon: <BellOutlined />, label: 'Notifications' },
  ];

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={250} theme="dark" style={{ background: '#001529' }}>
        <div className="logo">HiredIn {user?.name ? `- ${user.name}` : ''}</div>
        <Menu 
          theme="dark" 
          mode="inline" 
          selectedKeys={[location.pathname]} 
          items={menuItems}
          onClick={handleMenuClick}
        />
        <div style={{ position: 'absolute', bottom: 16, width: '100%', textAlign: 'center' }}>
          <Button type="primary" danger icon={<LogoutOutlined />} onClick={() => { logout(); navigate('/login'); }}>
            Logout
          </Button>
        </div>
      </Sider>
      <Layout className="site-layout">
        <Header className="site-layout-background" style={{ padding: 0, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: '0 24px', color: '#0056b3' }}>Welcome, {user?.name || 'Company'}</h2>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, minHeight: 280, background: '#fff', borderRadius: '8px' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
