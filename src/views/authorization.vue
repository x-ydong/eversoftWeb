<template>
  <div
    class="authorization"
    :style="'background-image:url(' + Background + ');'"
  >
    <div class="leftContent">
      <header> 智能印刷管理系统<span>管理系统授权</span></header>
      <el-form
        ref="authorizationForm"
        :model="authorizationForm"
        :rules="authorizationRules"
        label-position="left"
        label-width="0px"
        class="authorization-form"
      >
        <el-form-item>
          <el-progress class="progress" :percentage="50" :show-text="false" />
        </el-form-item>
        <template v-if="successForm.show">
          <el-form-item>
            <h3 style="text-align:center;">授权成功,您的登陆信息为</h3>
          </el-form-item>
          <el-form-item label="工厂名称" label-width="90px">
            <span>{{ successForm.factoryName }}</span>
          </el-form-item>
          <el-form-item label="管理员账户" label-width="90px">
            <span>{{ successForm.username }}</span>
          </el-form-item>
          <el-form-item label="初始密码" label-width="90px">
            <span>{{ successForm.password }}</span>
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item prop="factoryName">
            <el-input v-model="authorizationForm.factoryName" placeholder="请输入工厂名称">
              <i slot="prefix" class="el-icon-s-platform el-input__icon input-icon" style="color:#989ba0;" />
            </el-input>
          </el-form-item>
          <el-form-item prop="instanceId">
            <el-input
              v-model="authorizationForm.instanceId"
              type="text"
              placeholder="请输入实例id"
            >
              <svg-icon
                slot="prefix"
                icon-class="user"
                class="el-input__icon input-icon"
              />
            </el-input>
          </el-form-item>
          <el-form-item prop="license">
            <el-input
              v-model="authorizationForm.license"
              type="text"
              placeholder="请输入授权码"
            >
              <svg-icon
                slot="prefix"
                icon-class="password"
                class="el-input__icon input-icon"
              />
            </el-input>
          </el-form-item>
          <el-form-item style="width:100%;margin-top:45px;">
            <el-button
              :loading="loading"
              size="medium"
              type="warning"
              style="width:100%;height: 45px;"
              @click="authorization"
            >
              <span v-if="!loading">在线授权</span>
              <span v-else>授 权 中...</span>
            </el-button>
          </el-form-item>
        </template>
        <router-link class="returnLogin" to="/login">返回登录</router-link>
      </el-form>
      <p>{{ $store.state.settings.footerTxt }}</p>
    </div>
  </div>
</template>

<script>
import { authorization } from '@/api/login'
import Background from '@/assets/images/background2.png'
export default {
  name: 'Login',
  data() {
    return {
      Background: Background,
      loading: false,
      authorizationForm: {
        factoryName: '',
        instanceId: '',
        license: ''
      },
      authorizationRules: {
        factoryName: [
          { required: true, trigger: 'blur', message: '工厂名称不能为空' }
        ],
        instanceId: [
          { required: true, trigger: 'blur', message: '实例id不能为空' }
        ],
        license: [
          { required: true, trigger: 'blur', message: '授权码不能为空' }
        ]
      },
      successForm: {
        factoryName: '',
        username: '',
        password: '',
        show: false
      }
    }
  },
  created() {

  },

  methods: {
    authorization() {
      this.$refs.authorizationForm.validate(async(valid) => {
        if (valid) {
          this.loading = true
          const res = await authorization(this.authorizationForm)
          if (res.success) {
            this.$message({
              message: '授权成功',
              type: 'success'
            })
            Object.assign(this.successForm, res.data.content)
            this.successForm.show = true
            this.loading = false
          } else {
            this.loading = false
          }
        }
      })
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.authorization {
  display: flex;
  align-items: center;
  height: 100%;
  background-size: cover;
  .leftContent{
    margin-left: 12%;
    width: 385px;
    header{
      color: #ffffff;
      font-size: 20px;
      font-weight: 500;
      margin-bottom: 15px;
      display: flex;
      align-items: flex-end;
      span{
        font-size: 16px;
        padding-left: 15px;
      }
    }
    .returnLogin{
      display: block;
      color: #1277ff;
      font-size: 14px;
      text-align: center;
      cursor: pointer;
      &:hover{
        text-decoration:underline;
      }
    }
  }
  p{
    font-size: 12px;
    color: #ffffff;
    margin-top: 15px;
    text-align: center;
  }
}
.title {
  margin: 0 auto 30px auto;
  text-align: center;
  color: #707070;
}

.progress{
  .el-progress-bar{
    .el-progress-bar__outer{
      height: 2px !important;
    }
  }
}
.authorization-form{
  border-radius: 6px;
  background: #ffffff;
  width: 385px;
  padding:35px;
  .el-input {
    height: 42px;
    input {
      height: 42px;
    }
  }
  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 2px;
  }
}
.login-tip {
  font-size: 13px;
  text-align: center;
  color: #bfbfbf;
}
.login-code {
  width: 33%;
  display: inline-block;
  height: 38px;
  float: right;
  img {
    cursor: pointer;
    vertical-align: middle;
  }
}
#gateway:hover{
  color: #FF9900 !important;
}
</style>
