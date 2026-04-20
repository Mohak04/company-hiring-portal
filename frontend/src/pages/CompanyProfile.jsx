import React, { useEffect, useState, useContext } from 'react';
import { Typography, Card, Descriptions, Spin } from 'antd';
import { BankOutlined } from '@ant-design/icons';
import api from '../services/api';

const { Title, Text } = Typography;

const CompanyProfile = () => {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await api.get('/company/profile');
        setCompany(res.data);
      } catch (err) {
        console.error('Failed to fetch company profile');
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', marginTop: 100 }}><Spin size="large" /></div>;

  return (
    <Card style={{ maxWidth: 800, margin: '0 auto', borderTop: '4px solid #0056b3' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <BankOutlined style={{ fontSize: 64, color: '#0056b3' }} />
        <Title level={3} style={{ marginTop: 16 }}>{company?.name}</Title>
        <Text type="secondary">{company?.industry} • {company?.location}</Text>
      </div>
      <Descriptions bordered column={1}>
        <Descriptions.Item label="Company Name">{company?.name}</Descriptions.Item>
        <Descriptions.Item label="Industry">{company?.industry}</Descriptions.Item>
        <Descriptions.Item label="Location">{company?.location}</Descriptions.Item>
        <Descriptions.Item label="HR Email"><a href={`mailto:${company?.email}`}>{company?.email}</a></Descriptions.Item>
        <Descriptions.Item label="Contact Number">{company?.contactNumber}</Descriptions.Item>
        <Descriptions.Item label="Company Description">{company?.description}</Descriptions.Item>
      </Descriptions>
    </Card>
  );
};

export default CompanyProfile;
