import React, { useState, useRef } from 'react';
import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Select,
  VStack,
  Heading,
  useToast,
  Flex,
  Box,
  Text,
  SimpleGrid,
  InputGroup,
  InputLeftElement,
  Icon,
  Divider,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { db, storage } from '../firebase-config';
import { addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Mail, Phone, Linkedin, FileText, User, DollarSign, Briefcase, ChevronDown } from 'lucide-react';

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ApplicationForm {
  fullName: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  resume: File | null;
  experience: string;
  currentSalary: string;
  targetComp: string;
  employmentStatus: string;
  pipelineVelocity: string;
  primaryMotivation: string;
}

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% {transform: translateY(0);}
  40% {transform: translateY(-10px);}
  60% {transform: translateY(-5px);}
`;

const ApplicationModal: React.FC<ApplicationModalProps> = ({ isOpen, onClose }) => {
  const initialFormState: ApplicationForm = {
    fullName: '',
    email: '',
    phone: '',
    linkedinUrl: '',
    resume: null,
    experience: '',
    currentSalary: '',
    targetComp: '',
    employmentStatus: '',
    pipelineVelocity: '',
    primaryMotivation: '',
  };

  const [formData, setFormData] = useState<ApplicationForm>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showScrollArrow, setShowScrollArrow] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop - clientHeight < 20) {
      setShowScrollArrow(false);
    } else {
      setShowScrollArrow(true);
    }
  };

  // Reset arrow visibility when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setShowScrollArrow(true);
    }
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        toast({
          title: 'Invalid File',
          description: 'Please upload a PDF document.',
          status: 'warning',
          duration: 3000,
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setFormData((prev) => ({ ...prev, resume: file }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let resumeUrl = '';

      // 1. Upload resume to Firebase Storage (If provided)
      if (formData.resume) {
        const storageRef = ref(storage, `resumes/${formData.fullName} - ${Date.now()} - ${formData.resume.name}`);
        const uploadResult = await uploadBytes(storageRef, formData.resume);
        resumeUrl = await getDownloadURL(uploadResult.ref);
      }

      // 2. Save form data to Firestore
      const { resume, ...rest } = formData;
      const applicationData = {
        ...rest,
        resumeUrl,
        resume: resumeUrl,
        submittedAt: new Date(),
        status: 'new'
      };

      await addDoc(collection(db, 'applications'), applicationData);

      // 3. Success
      toast({
        title: 'Application Received',
        description: "Your application has been received by our team.",
        status: 'success',
        duration: 5000,
      });
      setFormData(initialFormState);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onClose();

    } catch (error) {
      console.error("Error submitting application: ", error);
      toast({
        title: 'Submission Failed',
        description: "Please try again or contact support if the issue persists.",
        status: 'error',
        duration: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const SectionHeader = ({ title, icon }: { title: string, icon?: React.ElementType }) => (
    <Flex align="center" mb={4} mt={2} borderBottom="2px solid" borderColor="#E2E8F0" pb={2}>
      {icon && <Icon as={icon} mr={2} color="#D65A31" />}
      <Heading as="h3" size="sm" letterSpacing="wide" color="#2D3748" textTransform="uppercase">
        {title}
      </Heading>
    </Flex>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="3xl" scrollBehavior="inside">
      <ModalOverlay backdropFilter="blur(5px)" bg="blackAlpha.600" />
      <ModalContent borderRadius="xl" boxShadow="2xl">
        <ModalHeader bg="gray.50" borderBottomWidth="1px" py={6}>
          <Flex direction="column" align="center">
            <Box w="40px" h="4px" bg="#D65A31" mb={4} borderRadius="full" />
            <Heading size="lg" fontFamily="heading" color="#1A202C" mb={2}>
              Apply for Representation
            </Heading>
            <Text color="gray.500" fontSize="md" fontWeight="normal">
              Tell us about your background, goals, and current search.
            </Text>
          </Flex>
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody py={8} px={{ base: 6, md: 10 }} onScroll={handleScroll} ref={modalBodyRef}>
          <form id="application-form" onSubmit={handleSubmit}>
            <VStack spacing={8} align="stretch">

              {/* Section A: Contact information */}
              <Box>
                <SectionHeader title="Your Information" icon={User} />
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <FormControl isRequired>
                    <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Full Name</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none"><Icon as={User} color="gray.400" /></InputLeftElement>
                      <Input
                        name="fullName"
                        placeholder="e.g. Alex Mercer"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        focusBorderColor="#D65A31"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Email Address</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none"><Icon as={Mail} color="gray.400" /></InputLeftElement>
                      <Input
                        type="email"
                        name="email"
                        placeholder="alex@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        focusBorderColor="#D65A31"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Phone Number (Optional)</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none"><Icon as={Phone} color="gray.400" /></InputLeftElement>
                      <Input
                        type="tel"
                        name="phone"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={handleInputChange}
                        focusBorderColor="#D65A31"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">LinkedIn Profile (Optional)</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none"><Icon as={Linkedin} color="gray.400" /></InputLeftElement>
                      <Input
                        name="linkedinUrl"
                        placeholder="https://linkedin.com/in/..."
                        value={formData.linkedinUrl}
                        onChange={handleInputChange}
                        focusBorderColor="#D65A31"
                      />
                    </InputGroup>
                  </FormControl>
                </SimpleGrid>

                {/* Compact Resume Upload */}
                <FormControl mt={6}>
                  <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Resume (Optional)</FormLabel>
                  <Flex
                    align="center"
                    border="1px solid"
                    borderColor="gray.300"
                    borderRadius="md"
                    p={2}
                    _hover={{ borderColor: "#D65A31" }}
                    transition="all 0.2s"
                    bg="white"
                  >
                    <Button
                      as="label"
                      htmlFor="resume-upload"
                      size="sm"
                      bg="gray.100"
                      color="gray.700"
                      leftIcon={<Icon as={FileText} />}
                      cursor="pointer"
                      mr={3}
                      flexShrink={0}
                      _hover={{ bg: "gray.200" }}
                    >
                      Choose File
                      <input
                        id="resume-upload"
                        type="file"
                        name="resume"
                        accept=".pdf"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                      />
                    </Button>
                    <Text fontSize="sm" color="gray.600" isTruncated>
                      {formData.resume ? formData.resume.name : "No file chosen"}
                    </Text>
                  </Flex>
                </FormControl>
              </Box>

              {/* Section B: The Gate */}
              <Box>
                <SectionHeader title="Experience" icon={Briefcase} />
                <FormControl isRequired>
                  <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Total Career Experience</FormLabel>
                  <Select
                    name="experience"
                    placeholder="Select duration"
                    value={formData.experience}
                    onChange={handleInputChange}
                    focusBorderColor="#D65A31"
                  >
                    <option>Less than 3 years</option>
                    <option>3 – 7 years</option>
                    <option>8 – 15 years</option>
                    <option>15+ years</option>
                  </Select>
                </FormControl>
              </Box>

              {/* Section C & D Combined for Layout */}
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>

                {/* Section C: Compensation */}
                <Box>
                  <SectionHeader title="Compensation" icon={DollarSign} />
                  <VStack spacing={4}>
                    <FormControl>
                      <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Current Base Salary (Optional)</FormLabel>
                      <Select name="currentSalary" value={formData.currentSalary} onChange={handleInputChange} placeholder="Select range" focusBorderColor="#D65A31">
                        <option>Under $80,000</option>
                        <option>$80,000 – $120,000</option>
                        <option>$120,000 – $200,000</option>
                        <option>$200,000 – $400,000+</option>
                      </Select>
                    </FormControl>
                    <FormControl>
                      <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Target Compensation (Optional)</FormLabel>
                      <Select name="targetComp" value={formData.targetComp} onChange={handleInputChange} placeholder="Select range" focusBorderColor="#D65A31">
                        <option>&lt;$150k</option>
                        <option>$150k - $250k</option>
                        <option>$250k - $400k</option>
                        <option>$400k+</option>
                      </Select>
                    </FormControl>
                  </VStack>
                </Box>

                {/* Section D: Current search */}
                <Box>
                  <SectionHeader title="Current Search" />
                  <VStack spacing={4}>
                    <FormControl isRequired>
                      <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Employment Status</FormLabel>
                      <Select name="employmentStatus" value={formData.employmentStatus} onChange={handleInputChange} placeholder="Select status" focusBorderColor="#D65A31">
                        <option>Employed Passive: Happily Employed but open to strategic moves</option>
                        <option>Employed Active: Employed but actively looking for a new home</option>
                        <option>Recent Transition: Between positions for 0-6 months</option>
                        <option>Full Transition: Actively looking for &gt; 6 months</option>
                        <option>Re-entry: Out of the market &gt; 24 months but now looking</option>
                      </Select>
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Search Progress</FormLabel>
                      <Select name="pipelineVelocity" value={formData.pipelineVelocity} onChange={handleInputChange} placeholder="Select progress" focusBorderColor="#D65A31">
                        <option>Cold: Not started/just started looking; no traction yet.</option>
                        <option>Warm: Applied to roles, waiting on responses.</option>
                        <option>Hot: Currently in active interview loops.</option>
                        <option>Closing: Have an offer in hand (or expecting one soon) and need negotiation support.</option>
                      </Select>
                    </FormControl>
                  </VStack>
                </Box>
              </SimpleGrid>

              <Box>
                <FormControl isRequired>
                  <FormLabel fontSize="sm" fontWeight="bold" color="gray.700">Primary Motivation</FormLabel>
                  <Select name="primaryMotivation" value={formData.primaryMotivation} onChange={handleInputChange} placeholder="What drives this move?" focusBorderColor="#D65A31">
                    <option>Stability: "I need to secure a role as quickly as possible to cover expenses."</option>
                    <option>Growth: "I am looking to level up my title/compensation in my next move."</option>
                    <option>Pivot: "I want to switch industries/functions completely."</option>
                    <option value={'Strategy: "I need a partner to manage my career architecture and negotiation."'}>Strategy: "I want a partner to support my search and negotiation."</option>
                  </Select>
                </FormControl>
              </Box>

            </VStack>
          </form>
        </ModalBody>

        <ModalFooter bg="gray.50" py={6} position="relative">
          {showScrollArrow && (
            <Flex
              position="absolute"
              top="-3rem"
              left="0"
              right="0"
              direction="column"
              align="center"
              color="#D65A31"
              animation={`${bounce} 2s infinite`}
              pointerEvents="none"
              zIndex={10}
              bgGradient="linear(to-t, white 0%, transparent 100%)"
              pt={4}
              pb={2}
            >
              <Text fontSize="xs" fontWeight="bold" mb={1} bg="whiteAlpha.900" px={2} borderRadius="md" boxShadow="sm">SCROLL FOR MORE</Text>
              <Icon as={ChevronDown} w={6} h={6} filter="drop-shadow(0px 2px 2px rgba(0,0,0,0.1))" />
            </Flex>
          )}

          <Button variant="ghost" mr={3} onClick={onClose} size="lg">
            Cancel
          </Button>
          <Button
            form="application-form"
            type="submit"
            bg="#D65A31"
            color="white"
            size="lg"
            px={8}
            _hover={{ bg: '#A94D29', transform: 'translateY(-1px)', boxShadow: 'md' }}
            _active={{ bg: '#8B3D1F' }}
            transition="all 0.2s"
            isLoading={isSubmitting}
            loadingText="Processing"
            leftIcon={<Icon as={FileText} />}
          >
            Submit Application
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ApplicationModal;
